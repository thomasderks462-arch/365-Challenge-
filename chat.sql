-- Chat en meldingen. Plak dit hele bestand in Supabase > SQL Editor en klik op Run.
-- Je punten en spelers blijven gewoon staan.
create table if not exists messages (
  id bigint generated always as identity primary key,
  room text not null references rooms(code),
  player uuid not null references players(id),
  body text not null check (length(body) between 1 and 1000),
  at timestamptz not null default now(),
  pushed boolean not null default false);
create index if not exists messages_room on messages(room, id);
create table if not exists push_subs (
  endpoint text primary key check (length(endpoint) < 1000),
  player uuid not null references players(id),
  p256dh text not null, auth text not null,
  made timestamptz not null default now());
create table if not exists push_keys (id int primary key default 1 check (id = 1), pub text not null, priv text not null);
alter table messages enable row level security;
alter table push_subs enable row level security;
alter table push_keys enable row level security;
revoke all on messages, push_subs, push_keys from anon, authenticated;

create or replace function get_msgs(p_id uuid, p_secret uuid, p_after bigint default 0) returns json language plpgsql security definer set search_path = public as $$
declare r text;
begin
  select room into r from players where id = p_id and secret = p_secret;
  if r is null then raise exception 'Speler niet gevonden'; end if;
  return coalesce((select json_agg(json_build_object('id', m.id, 'p', m.player, 'b', m.body, 't', extract(epoch from m.at)) order by m.id)
    from (select * from messages where room = r and id > p_after order by id desc limit 200) m), '[]'::json);
end $$;

create or replace function send_msg(p_id uuid, p_secret uuid, p_body text) returns bigint language plpgsql security definer set search_path = public as $$
declare r text; n bigint;
begin
  select room into r from players where id = p_id and secret = p_secret;
  if r is null then raise exception 'Speler niet gevonden'; end if;
  if (select count(*) from messages where player = p_id and at > now() - interval '1 minute') >= 30 then raise exception 'Rustig aan, probeer het zo weer.'; end if;
  insert into messages(room, player, body) values (r, p_id, trim(p_body)) returning id into n;
  return n;
end $$;

create or replace function save_sub(p_id uuid, p_secret uuid, p_endpoint text, p_p256dh text, p_auth text) returns void language plpgsql security definer set search_path = public as $$
begin
  perform 1 from players where id = p_id and secret = p_secret;
  if not found then raise exception 'Speler niet gevonden'; end if;
  insert into push_subs(endpoint, player, p256dh, auth) values (p_endpoint, p_id, p_p256dh, p_auth)
  on conflict (endpoint) do update set player = excluded.player, p256dh = excluded.p256dh, auth = excluded.auth;
  delete from push_subs where player = p_id and endpoint not in (select endpoint from push_subs where player = p_id order by made desc limit 5);
end $$;

create or replace function drop_sub(p_id uuid, p_secret uuid, p_endpoint text) returns void language sql security definer set search_path = public as $$
  delete from push_subs where endpoint = p_endpoint and player = (select id from players where id = p_id and secret = p_secret)
$$;

grant execute on function get_msgs(uuid, uuid, bigint), send_msg(uuid, uuid, text), save_sub(uuid, uuid, text, text, text), drop_sub(uuid, uuid, text) to anon;
notify pgrst, 'reload schema';
