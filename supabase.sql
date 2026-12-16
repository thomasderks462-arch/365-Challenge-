-- Plak dit hele bestand in Supabase > SQL Editor en klik op Run.
create table if not exists rooms (code text primary key, start date not null default '2027-01-01', made timestamptz default now());
create table if not exists players (
  id uuid primary key default gen_random_uuid(),
  secret uuid not null default gen_random_uuid(),
  room text not null references rooms(code),
  name text not null check (length(name) between 1 and 20),
  stage int not null default 0 check (stage between 0 and 3),
  days jsonb not null default '{}' check (length(days::text) < 200000),
  joined timestamptz not null default now(),
  unique (room, name));
-- Niemand mag direct bij de tabellen, alles loopt via de functies hieronder.
alter table rooms enable row level security;
alter table players enable row level security;

create or replace function make_room() returns text language plpgsql security definer set search_path = public as $$
declare c text;
begin
  -- Er is maar een challenge: die van jullie.
  lock table rooms in exclusive mode;
  if exists(select 1 from rooms) then raise exception 'Deze app is prive. Open hem met je eigen link.'; end if;
  c := upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10));
  insert into rooms(code) values (c);
  return c;
end $$;

create or replace function join_room(p_room text, p_name text) returns json language plpgsql security definer set search_path = public as $$
declare r players;
begin
  perform 1 from rooms where code = p_room for update;
  if not found then raise exception 'Deze code bestaat niet'; end if;
  -- Zelfde naam met dezelfde uitnodigingslink: verder als die speler (nieuwe telefoon).
  select * into r from players where room = p_room and name = trim(p_name);
  if found then return json_build_object('id', r.id, 'secret', r.secret); end if;
  if (select count(*) from players where room = p_room) >= 2 then raise exception 'Deze challenge zit vol'; end if;
  insert into players(room, name) values (p_room, trim(p_name)) returning * into r;
  return json_build_object('id', r.id, 'secret', r.secret);
end $$;

create or replace function get_room(p_room text) returns json language sql security definer set search_path = public as $$
  select json_build_object('start', r.start, 'players', coalesce((
    select json_agg(json_build_object('id', p.id, 'name', p.name, 'stage', p.stage, 'days', p.days,
      'joined', extract(epoch from p.joined)) order by p.joined)
    from players p where p.room = r.code), '[]'::json))
  from rooms r where r.code = p_room
$$;

create or replace function save_me(p_id uuid, p_secret uuid, p_stage int, p_days jsonb) returns void language plpgsql security definer set search_path = public as $$
begin
  update players set stage = coalesce(p_stage, stage), days = days || coalesce(p_days, '{}'::jsonb)
  where id = p_id and secret = p_secret;
  if not found then raise exception 'Speler niet gevonden'; end if;
end $$;

create or replace function set_start(p_id uuid, p_secret uuid, p_start date) returns void language plpgsql security definer set search_path = public as $$
begin
  update rooms set start = p_start where code = (select room from players where id = p_id and secret = p_secret);
  if not found then raise exception 'Speler niet gevonden'; end if;
end $$;

create or replace function room_exists(p_room text) returns boolean language sql security definer set search_path = public as $$
  select exists(select 1 from rooms where code = p_room)
$$;

-- Opslag voor foto's en filmpjes, maximaal 50 MB per stuk
insert into storage.buckets(id, name, public, file_size_limit, allowed_mime_types)
values ('bewijs', 'bewijs', true, 52428800, array['image/jpeg','image/png','image/webp','video/mp4','video/webm','video/quicktime'])
on conflict (id) do nothing;
drop policy if exists "bewijs uploaden" on storage.objects;
create policy "bewijs uploaden" on storage.objects for insert to anon
  with check (bucket_id = 'bewijs' and public.room_exists((storage.foldername(name))[1]));

-- De app mag alleen deze functies gebruiken, niet de tabellen zelf.
revoke all on rooms, players from anon, authenticated;
grant usage on schema public to anon;
grant execute on function make_room(), join_room(text, text), get_room(text), save_me(uuid, uuid, int, jsonb), set_start(uuid, uuid, date), room_exists(text) to anon;
notify pgrst, 'reload schema';
