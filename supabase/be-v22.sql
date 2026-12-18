create table be_internal.game_sessions (
 lobby uuid primary key references be_internal.lobbies(id) on delete cascade,
 game text not null, version bigint not null default 1,
 roster jsonb not null, state jsonb not null,
 updated_at timestamptz not null default now()
);
alter table be_internal.game_sessions enable row level security;
revoke all on be_internal.game_sessions from public, anon, authenticated;
create table be_internal.game_worker_rate(actor uuid primary key references auth.users(id) on delete cascade, seen timestamptz not null);
alter table be_internal.game_worker_rate enable row level security;
revoke all on be_internal.game_worker_rate from public, anon, authenticated;
create function be_internal.online_capacity(game text) returns integer language sql immutable set search_path='' as $$
 select case game when 'checkers' then 2 when 'chess' then 2 when 'barricade' then 2 when 'vira' then 4 when 'sueca' then 4 when 'stop' then 8 when 'sketch' then 8 when 'codigo-secreto' then 12 else null end
$$;
create function be_internal.online_seat_guard() returns trigger language plpgsql set search_path='' as $$
declare cap integer; g text;
begin
 select game into g from be_internal.lobbies where id=new.lobby for update;
 cap:=be_internal.online_capacity(g);
 if cap is not null then
  if (select count(*) from be_internal.seats where lobby=new.lobby)>=cap or exists(select 1 from be_internal.game_sessions where lobby=new.lobby and state->>'phase' is distinct from 'lobby') then raise exception 'Sala cheia ou partida em curso'; end if;
 end if;
 return new;
end $$;
create trigger online_seat_guard before insert on be_internal.seats for each row execute function be_internal.online_seat_guard();
create function be_internal.online_game_guard() returns trigger language plpgsql set search_path='' as $$
declare cap integer;
begin
 if new.game is distinct from old.game then
  cap:=be_internal.online_capacity(new.game);
  if cap is not null and (select count(*) from be_internal.seats where lobby=new.id)>cap then raise exception 'Demasiados jogadores para este jogo'; end if;
  delete from be_internal.game_sessions where lobby=new.id;
 end if;
 return new;
end $$;
create trigger online_game_guard before update of game on be_internal.lobbies for each row execute function be_internal.online_game_guard();
-- Only edge function service credentials may call this; actor is obtained by verified JWT in function.
create function public.be_game_worker(actor uuid, slug text, expected bigint default null, roster_expected jsonb default null, next_state jsonb default null, result_text text default null, match uuid default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare l be_internal.lobbies%rowtype; cur be_internal.game_sessions%rowtype; roster jsonb; cap integer; v bigint;
begin
 if current_setting('request.jwt.claim.role',true) is distinct from 'service_role' and coalesce(auth.jwt()->>'role','')<>'service_role' then raise exception 'forbidden'; end if;
 cap:=be_internal.online_capacity(slug);
 if cap is null or actor is null then raise exception 'invalid';end if;
 if expected is null then
  insert into be_internal.game_worker_rate values(actor,clock_timestamp()) on conflict on constraint game_worker_rate_pkey do update set seen=excluded.seen where be_internal.game_worker_rate.seen<clock_timestamp()-interval '90 milliseconds';
  if not found then return '{"error":"slow"}'; end if;
 end if;
 select b.* into l from be_internal.lobbies b join be_internal.seats s on s.lobby=b.id where s.player=actor and b.game=slug and b.expires>now() for update of b;
 if l.id is null then return '{"error":"room"}'; end if;
 select jsonb_agg(jsonb_build_object('id',m.id,'name',m.nickname) order by (m.id=l.owner_id) desc,m.id) into roster from be_internal.seats z join be_internal.members m on m.id=z.player where z.lobby=l.id;
 if jsonb_array_length(roster)>cap then return '{"error":"capacity"}';end if;
 select * into cur from be_internal.game_sessions where lobby=l.id;
 if expected is null then
  return jsonb_build_object('room',l.id,'code',l.pin,'owner',l.owner_id,'roster',roster,'version',coalesce(cur.version,0),'state',cur.state,'previousRoster',cur.roster);
 end if;
 if expected<>coalesce(cur.version,0) or roster_expected is distinct from roster then return '{"error":"conflict"}';end if;
 if next_state is null or octet_length(next_state::text)>600000 then return '{"error":"invalid"}';end if;
 insert into be_internal.game_sessions(lobby,game,version,roster,state) values(l.id,slug,expected+1,roster,next_state) on conflict(lobby) do update set version=excluded.version,roster=excluded.roster,state=excluded.state,updated_at=now() returning version into v;
 if result_text is not null and match is not null then
  insert into be_internal.matches(player,game,match_id,result) select (p->>'id')::uuid,slug,match,left(result_text,80) from jsonb_array_elements(roster) p on conflict do nothing;
 end if;
 return jsonb_build_object('version',v);
end $$;
revoke all on function public.be_game_worker(uuid,text,bigint,jsonb,jsonb,text,uuid) from public,anon,authenticated;
grant execute on function public.be_game_worker(uuid,text,bigint,jsonb,jsonb,text,uuid) to service_role;

insert into public.be_games(slug,title,released) values ('checkers','Damas',true),('codigo-secreto','Código Secreto',true),('stop','Stop',true),('barricade','Barricade',true),('vira','UNO',true),('sueca','Sueca',true),('chess','Xadrez',true),('sketch','Sketch',true) on conflict(slug) do update set title=excluded.title,released=true;
