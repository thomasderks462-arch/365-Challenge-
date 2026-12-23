-- Update 3: bewijs wordt gekeurd door een AI. Alleen de server kan nog punten geven.
-- Plak dit hele bestand in Supabase > SQL Editor en klik op Run. Alles wat er al is blijft staan.

-- Bijhouden hoe vaak iemand laat keuren, zodat het gratis deel van de AI niet opraakt.
create table if not exists keuringen (player uuid not null references players(id), at timestamptz not null default now());
create index if not exists keuringen_player on keuringen(player, at);
alter table keuringen enable row level security;
revoke all on keuringen from anon, authenticated;

-- De app mag geen dagen meer zelf goedkeuren: dat doet de AI of je maatje via de server.
-- Ongedaan maken, je intro en het hardloopprogramma blijven gewoon werken.
create or replace function save_me(p_id uuid, p_secret uuid, p_stage int, p_days jsonb) returns void language plpgsql security definer set search_path = public as $$
begin
  update players set stage = coalesce(p_stage, stage), days = days || coalesce((
    select jsonb_object_agg(e.k, e.v) from jsonb_each(coalesce(p_days, '{}'::jsonb)) as e(k, v)
    where e.k = 'run' or (e.k ~ '^[0-9]+$' and coalesce(e.v ->> 'l', '0') not in ('1', '2', '3'))), '{}'::jsonb)
  where id = p_id and secret = p_secret;
  if not found then raise exception 'Speler niet gevonden'; end if;
end $$;

-- Laat de app weten dat de AI-keuring aan staat.
create or replace function get_room(p_room text) returns json language sql security definer set search_path = public as $$
  select json_build_object('v', 3, 'start', r.start, 'players', coalesce((
    select json_agg(json_build_object('id', p.id, 'name', p.name, 'stage', p.stage, 'days', p.days,
      'joined', extract(epoch from p.joined)) order by p.joined)
    from players p where p.room = r.code), '[]'::json),
    'reacties', coalesce((select json_agg(json_build_array(x.van, x.voor, x.dag, x.e))
    from reacties x join players p on p.id = x.van where p.room = r.code), '[]'::json))
  from rooms r where r.code = p_room
$$;
notify pgrst, 'reload schema';
