-- Update 2: herinnering, melding als de ander klaar is, foto's in de chat en reacties.
-- Plak dit hele bestand in Supabase > SQL Editor en klik op Run. Alles wat er al is blijft staan.

-- Foto's in de chat
alter table messages add column if not exists img text;
alter table messages drop constraint if exists messages_body_check;
alter table messages add constraint messages_body_check check (length(body) <= 1000 and (length(body) > 0 or img is not null));

create or replace function get_msgs(p_id uuid, p_secret uuid, p_after bigint default 0) returns json language plpgsql security definer set search_path = public as $$
declare r text;
begin
  select room into r from players where id = p_id and secret = p_secret;
  if r is null then raise exception 'Speler niet gevonden'; end if;
  return coalesce((select json_agg(json_build_object('id', m.id, 'p', m.player, 'b', m.body, 'i', m.img, 't', extract(epoch from m.at)) order by m.id)
    from (select * from messages where room = r and id > p_after order by id desc limit 200) m), '[]'::json);
end $$;

create or replace function send_foto(p_id uuid, p_secret uuid, p_img text, p_body text) returns bigint language plpgsql security definer set search_path = public as $$
declare r text; n bigint;
begin
  select room into r from players where id = p_id and secret = p_secret;
  if r is null then raise exception 'Speler niet gevonden'; end if;
  if p_img !~ ('^' || r || '/[0-9a-f-]{36}\.(jpg|png|webp)$') then raise exception 'Deze foto klopt niet'; end if;
  if (select count(*) from messages where player = p_id and at > now() - interval '1 minute') >= 30 then raise exception 'Rustig aan, probeer het zo weer.'; end if;
  insert into messages(room, player, body, img) values (r, p_id, trim(coalesce(p_body, '')), p_img) returning id into n;
  return n;
end $$;

-- Duimpje en vuurtje op elkaars dag
create table if not exists reacties (
  van uuid not null references players(id), voor uuid not null references players(id),
  dag int not null check (dag between 1 and 365), e text not null check (e in ('duim', 'vuur')),
  primary key (van, voor, dag, e));

create or replace function react(p_id uuid, p_secret uuid, p_voor uuid, p_dag int, p_e text) returns void language plpgsql security definer set search_path = public as $$
declare r text;
begin
  select room into r from players where id = p_id and secret = p_secret;
  if r is null then raise exception 'Speler niet gevonden'; end if;
  if p_voor = p_id or not exists(select 1 from players where id = p_voor and room = r) then raise exception 'Dat kan alleen bij de ander'; end if;
  delete from reacties where van = p_id and voor = p_voor and dag = p_dag and e = p_e;
  if not found then insert into reacties values (p_id, p_voor, p_dag, p_e); end if;
end $$;

create or replace function get_room(p_room text) returns json language sql security definer set search_path = public as $$
  select json_build_object('v', 2, 'start', r.start, 'players', coalesce((
    select json_agg(json_build_object('id', p.id, 'name', p.name, 'stage', p.stage, 'days', p.days,
      'joined', extract(epoch from p.joined)) order by p.joined)
    from players p where p.room = r.code), '[]'::json),
    'reacties', coalesce((select json_agg(json_build_array(x.van, x.voor, x.dag, x.e))
    from reacties x join players p on p.id = x.van where p.room = r.code), '[]'::json))
  from rooms r where r.code = p_room
$$;

-- Herinnering: standaard om 20:00, zelf te kiezen in de app
create table if not exists herinner (
  player uuid primary key references players(id),
  tijd text not null default '20:00' check (tijd in ('uit', '17:00', '18:00', '19:00', '20:00', '21:00', '22:00')),
  laatst date);
create table if not exists klaar_gemeld (player uuid not null references players(id), dag int not null, primary key (player, dag));
create table if not exists cron_sleutel (id int primary key default 1 check (id = 1), s uuid not null default gen_random_uuid());
insert into cron_sleutel(id) values (1) on conflict do nothing;

create or replace function tijd(p_id uuid, p_secret uuid, p_tijd text default null) returns text language plpgsql security definer set search_path = public as $$
begin
  perform 1 from players where id = p_id and secret = p_secret;
  if not found then raise exception 'Speler niet gevonden'; end if;
  if p_tijd is not null then
    insert into herinner(player, tijd) values (p_id, p_tijd) on conflict (player) do update set tijd = excluded.tijd;
  end if;
  return coalesce((select h.tijd from herinner h where h.player = p_id), '20:00');
end $$;

-- Wie heeft meldingen aan, is over zijn tijd heen en heeft vandaag nog niets gedaan? (Nederlandse tijd)
create or replace function herinner_open() returns table(player uuid, dag int) language sql security definer set search_path = public as $$
  select p.id, x.dag from players p join rooms r on r.code = p.room left join herinner h on h.player = p.id
  cross join lateral (select (now() at time zone 'Europe/Amsterdam')::date - r.start + 1 as dag) x
  where x.dag between 1 and 365 and exists(select 1 from push_subs s where s.player = p.id)
    and coalesce(h.tijd, '20:00') <> 'uit'
    and (now() at time zone 'Europe/Amsterdam')::time >= (case when h.tijd = 'uit' then '20:00' else coalesce(h.tijd, '20:00') end)::time
    and h.laatst is distinct from (now() at time zone 'Europe/Amsterdam')::date
    and coalesce(p.days -> x.dag::text ->> 'l', '0') not in ('1', '2', '3')
$$;

-- Haalt ze op en onthoudt dat ze vandaag een herinnering kregen, zodat het bij een per dag blijft.
create or replace function herinner_nu() returns table(player uuid, dag int) language plpgsql security definer set search_path = public as $$
#variable_conflict use_column
begin
  return query with o as (select * from herinner_open()),
    u as (insert into herinner(player, laatst) select o.player, (now() at time zone 'Europe/Amsterdam')::date from o
      on conflict (player) do update set laatst = excluded.laatst where herinner.laatst is distinct from excluded.laatst returning herinner.player)
    select o.player, o.dag from o join u on u.player = o.player;
end $$;

create or replace function herinner_tik() returns void language plpgsql security definer set search_path = public as $$
begin
  if exists(select 1 from herinner_open()) then
    perform net.http_post(url := 'https://mivlydrwujvuvshopkcn.supabase.co/functions/v1/Melding',
      headers := '{"Content-Type": "application/json"}'::jsonb,
      body := jsonb_build_object('doe', 'herinner', 's', (select s from cron_sleutel where id = 1)));
  end if;
end $$;

-- Rechten: de app mag alleen wat hij nodig heeft
alter table reacties enable row level security;
alter table herinner enable row level security;
alter table klaar_gemeld enable row level security;
alter table cron_sleutel enable row level security;
revoke all on reacties, herinner, klaar_gemeld, cron_sleutel from anon, authenticated;
revoke execute on function herinner_open(), herinner_nu(), herinner_tik() from public, anon, authenticated;
grant execute on function send_foto(uuid, uuid, text, text), react(uuid, uuid, uuid, int, text), tijd(uuid, uuid, text) to anon;
notify pgrst, 'reload schema';

-- Klok: kijkt elke 5 minuten of er iemand een herinnering moet krijgen
create extension if not exists pg_cron;
create extension if not exists pg_net;
select cron.schedule('herinnering', '*/5 * * * *', 'select public.herinner_tik()');
