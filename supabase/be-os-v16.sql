alter table be_internal.members add column cover text not null default 'sapphire', add column lobby_action timestamptz;
alter table public.be_notices drop constraint be_notices_kind_check, add constraint be_notices_kind_check check(kind in ('invite','accepted','profile','friendship','refresh','room'));
create table be_internal.lobbies(
 id uuid primary key default gen_random_uuid(), pin text unique not null default upper(encode(extensions.gen_random_bytes(5),'hex')),
 owner_id uuid unique not null references be_internal.members on delete cascade,
 game text references public.be_games(slug), expires timestamptz not null default now()+interval '2 hours');
create table be_internal.seats(
 player uuid primary key references be_internal.members on delete cascade,
 lobby uuid not null references be_internal.lobbies on delete cascade);
create index be_seats_room on be_internal.seats(lobby);
create table be_internal.matches(
 player uuid references be_internal.members on delete cascade, game text references public.be_games(slug),
 match_id uuid, result text not null check(length(result) between 1 and 80), finished timestamptz default now() not null, primary key(player,game,match_id));
create index be_history on be_internal.matches(player,finished desc);
alter table be_internal.lobbies enable row level security;
alter table be_internal.seats enable row level security;
alter table be_internal.matches enable row level security;
revoke all on be_internal.lobbies,be_internal.seats,be_internal.matches from public,anon,authenticated;
create or replace function public.be_party(action text default 'read', data jsonb default '{}') returns jsonb
language plpgsql security definer set search_path='' as $$
declare me uuid:=auth.uid(); rid uuid; target uuid; host uuid; dest uuid; code text;
begin
 if me is null or (auth.jwt()->>'is_anonymous') is distinct from 'false' then raise exception 'account_required'; end if;
 perform 1 from be_internal.members where id=me for update;
 if not found then raise exception 'profile_required'; end if;
 if action<>'read' then
  delete from be_internal.lobbies where expires<=now();
 end if;
 select l.id,l.owner_id into rid,host from be_internal.lobbies l join be_internal.seats s on s.lobby=l.id where s.player=me and l.expires>now() for update of l;
 if action='cover' then
  if data->>'value' in ('sapphire','violet','ice','graphite') then update be_internal.members set cover=data->>'value' where id=me; end if;
 elsif action='leave' then
  if host=me then delete from be_internal.lobbies where id=rid; else delete from be_internal.seats where player=me; end if;
  rid:=null;
 elsif action in ('create','join','invite') then
  update be_internal.members set lobby_action=clock_timestamp() where id=me and (lobby_action is null or lobby_action<clock_timestamp()-interval '2 seconds');
  if not found then return '{"error":"slow"}'; end if;
  if action='join' then
   if rid is not null then return '{"error":"occupied"}'; end if;
   select l.id into dest from be_internal.lobbies l where l.expires>now() and
   (l.pin=upper(trim(data->>'pin')) or (l.id::text=data->>'room' and exists(select from public.be_notices n where n.recipient=me and n.link=l.id and n.kind='room'))) for update;
   if dest is null or (select count(*) from be_internal.seats where lobby=dest)>=12 then return '{"error":"invalid"}'; end if;
   insert into be_internal.seats values(me,dest);rid:=dest;
  else
   if action='invite' then
    select m.id into target from be_internal.members m join be_internal.links f on f.accepted and me in(f.sender,f.recipient) and m.id in(f.sender,f.recipient)
    where m.id<>me and m.invites and m.id::text=data->>'person';
    if target is null or exists(select from public.be_notices where recipient=target and kind='room' and created_at>now()-interval '1 minute' and link=rid) then return '{"error":"invite"}';end if;
   end if;
   if rid is null then
    insert into be_internal.lobbies(owner_id) values(me) returning id into rid;
    insert into be_internal.seats values(me,rid);
   end if;
   if target is not null then
    if host is not null and host<>me then return '{"error":"host"}';end if;
    insert into public.be_notices(recipient,kind,link) values(target,'room',rid);
   end if;
  end if;
 elsif action='game' then
  if host is distinct from me then return '{"error":"host"}'; end if;
  select slug into code from public.be_games where released and slug=data->>'game';
  if code is null then return '{"error":"invalid"}';end if;
  update be_internal.lobbies set game=code where id=rid;
 elsif action<>'read' then raise exception 'bad_action';
 end if;
 return jsonb_build_object('room',(select jsonb_build_object('pin',l.pin,'owner',l.owner_id=me,'expires',l.expires,'game',l.game,
 'names',(select jsonb_agg(m.nickname order by (m.id=l.owner_id) desc,m.nickname) from be_internal.seats s join be_internal.members m on m.id=s.player where s.lobby=rid)) from be_internal.lobbies l where l.id=rid),
 'history',(select jsonb_agg(h) from (select g.title,m.result,m.finished from be_internal.matches m join public.be_games g on g.slug=m.game and g.released where m.player=me order by m.finished desc limit 30) h),
 'catalog',(select jsonb_agg(jsonb_build_object('slug',slug,'title',title) order by title) from public.be_games where released),
 'rare',(select jsonb_agg(a.title) from public.be_unlocks u join public.be_achievements a using(game_slug,code) join public.be_games g on g.slug=u.game_slug where u.user_id=me and g.released and (select count(*) from public.be_progress where game_slug=g.slug)>=10 and (select count(*) from public.be_unlocks x where x.game_slug=g.slug and x.code=u.code)*10<=(select count(*) from public.be_progress where game_slug=g.slug)));
end $$;
revoke all on function public.be_party(text,jsonb) from public,anon;
grant execute on function public.be_party(text,jsonb) to authenticated;
CREATE OR REPLACE FUNCTION public.be_dashboard(op text DEFAULT 'read'::text, payload jsonb DEFAULT '{}'::jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare me uuid:=auth.uid(); target uuid; nick text:=trim(payload->>'name'); avatar text:=payload->>'icon';
begin
 if me is null or (auth.jwt()->>'is_anonymous') is distinct from 'false' then raise exception 'account_required'; end if;
 insert into public.be_profiles(user_id) values(me) on conflict(user_id) do nothing;
 insert into be_internal.members(id) values(me) on conflict do nothing;
 if op='save' then
  if coalesce(length(nick),0) not between 1 and 24 or nick ~ '[[:cntrl:]]' or coalesce(avatar,'') not in ('◆','★','♛','⚡','☾','♠') then raise exception 'bad_profile'; end if;
  update be_internal.members set nickname=nick,icon=avatar,invites=(payload->>'invites')::boolean,styled=true,share_stats=coalesce((payload->>'shareStats')::boolean,share_stats),show_online=coalesce((payload->>'online')::boolean,show_online) where id=me;
  if payload->>'online'='false' then update public.be_presence set active_until='epoch' where member_id=me; end if;
 elsif op='invite' then
  update be_internal.members set sent_at=now() where id=me and (sent_at is null or sent_at<now()-interval '10 seconds');
  if not found then raise exception 'slow_down'; end if;
  select id into target from be_internal.members where tag=lower(trim(payload->>'code')) and invites and id<>me;
  if target is null then return '{"error":"invalid"}'; end if;
  insert into be_internal.links(sender,recipient) values(me,target) on conflict do nothing;
  if not found then return '{"error":"duplicate"}'; end if;
 elsif op='accept' then
  update be_internal.links set accepted=true where recipient=me and token=(payload->>'token')::uuid and not accepted returning sender into target;
  if not found then raise exception 'missing'; end if;
  update be_internal.members set connected=true where id in (me,target);
 elsif op='remove' then
  delete from be_internal.links where me in(sender,recipient) and token=(payload->>'token')::uuid;
 elsif op='seen' then
  update public.be_notices set seen=true where recipient=me and not seen and created_at<=(select created_at from public.be_notices where recipient=me and id=(payload->>'latest')::uuid);
 elsif op<>'read' then raise exception 'bad_operation';
 end if;
 return (select jsonb_build_object('cover',cover,'shareStats',share_stats,'notices',(select jsonb_agg(jsonb_build_object('id',n.id,'kind',n.kind,'host',(select m.nickname from be_internal.lobbies r join be_internal.members m on m.id=r.owner_id where n.kind='room' and r.id=n.link and r.expires>now()),'link',n.link,'seen',n.seen,'at',n.created_at) order by n.created_at desc) from public.be_notices n where n.recipient=me and n.kind<>'refresh'),
 'name',nickname,'icon',icon,'code',tag,'online',show_online,'self',me,
 'photo',(select updated_at from storage.objects where bucket_id='buedaedgy-avatars' and name=me::text||'.webp'),
 'since',(select created_at from public.be_profiles where user_id=me),
 'played',(select count(*) from public.be_progress p join public.be_games g on g.slug=p.game_slug where g.released and p.user_id=me),'invites',invites,
 'badges',jsonb_build_array(styled,connected),
 'xp',case when styled then 25 else 0 end + case when connected then 50 else 0 end +
 (select coalesce(sum(xp),0) from public.be_progress p join public.be_games g on g.slug=p.game_slug where g.released and p.user_id=me),
 'games',(select jsonb_agg(a.title) from public.be_unlocks u join public.be_achievements a using(game_slug,code) join public.be_games g on g.slug=u.game_slug where g.released and u.user_id=me),
 'friends',(select jsonb_agg(jsonb_build_object('cover',case when l.accepted then m.cover end,'activity',case when l.accepted and m.show_online then (select g.title from be_internal.seats s join be_internal.lobbies r on r.id=s.lobby join public.be_games g on g.slug=r.game and g.released where s.player=m.id and r.expires>now()) end,'token',l.token,'stats',case when l.accepted and m.share_stats then jsonb_build_object(
 'xp',(case when m.styled then 25 else 0 end)+(case when m.connected then 50 else 0 end)+(select coalesce(sum(xp),0) from public.be_progress p join public.be_games g on g.slug=p.game_slug where g.released and p.user_id=m.id),
 'earned',m.styled::int+m.connected::int+(select count(*) from public.be_unlocks u join public.be_games g on g.slug=u.game_slug where g.released and u.user_id=m.id),
 'played',(select count(*) from public.be_progress p join public.be_games g on g.slug=p.game_slug where g.released and p.user_id=m.id)) end,'id',case when l.accepted then m.id end,
 'photo',case when l.accepted then (select updated_at from storage.objects where bucket_id='buedaedgy-avatars' and name=m.id::text||'.webp') end,'name',m.nickname,'icon',m.icon,'accepted',l.accepted,'incoming',l.recipient=me))
 from be_internal.links l join be_internal.members m on m.id=case when l.sender=me then l.recipient else l.sender end where me in(l.sender,l.recipient)))
 from be_internal.members where id=me);
end $function$
;
create extension if not exists pg_net with schema extensions;
create table be_internal.push_keys(id boolean primary key check(id), keys jsonb not null);
create table be_internal.push_devices(endpoint text primary key, player uuid references be_internal.members on delete cascade, subscription jsonb not null);
create index be_push_player on be_internal.push_devices(player);
create table be_internal.push_jobs(ticket uuid primary key default gen_random_uuid(),recipient uuid, created timestamptz default now());
alter table be_internal.push_devices enable row level security;
alter table be_internal.push_keys enable row level security;
alter table be_internal.push_jobs enable row level security;
revoke all on be_internal.push_devices,be_internal.push_jobs,be_internal.push_keys from public,anon,authenticated;
create function public.be_push_device(sub jsonb default null, remove_device boolean default false) returns text language plpgsql security definer set search_path='' as $$
declare me uuid:=auth.uid(); ep text:=sub->>'endpoint';
begin
 if me is null or (auth.jwt()->>'is_anonymous') is distinct from 'false' then raise exception 'account_required'; end if;
 if sub is not null then
  perform 1 from be_internal.members where id=me for update;
  if remove_device then delete from be_internal.push_devices where endpoint=ep and player=me;
  else
   if length(sub::text)>4096 or ep !~ '^https://(fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|web\.push\.apple\.com|[a-z0-9-]+\.notify\.windows\.com)/[a-zA-Z0-9_:/=.?%&-]+$' or coalesce(length(sub#>>'{keys,p256dh}'),0)<>87 or coalesce(length(sub#>>'{keys,auth}'),0)<>22 then raise exception 'invalid_subscription';end if;
   if (select count(*) from be_internal.push_devices where player=me)>=5 and not exists(select from be_internal.push_devices where endpoint=ep and player=me) then raise exception 'limit';end if;
   insert into be_internal.push_devices values(ep,me,sub) on conflict(endpoint) do update set player=me,subscription=sub;
  end if;
 end if;
 return (select keys->>'publicKey' from be_internal.push_keys);
end $$;
revoke all on function public.be_push_device(jsonb,boolean) from public,anon;
grant execute on function public.be_push_device(jsonb,boolean) to authenticated;
create function public.be_push_claim(ticket_id uuid, candidate jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
declare person uuid;
begin
 delete from be_internal.push_jobs where ticket=ticket_id and created>now()-interval '2 minutes' returning recipient into person;
 if not found then return null;end if;
 insert into be_internal.push_keys values(true,candidate) on conflict do nothing;
 return jsonb_build_object('keys',(select keys from be_internal.push_keys),'devices',(select jsonb_agg(subscription) from be_internal.push_devices where player=person));
end $$;
revoke all on function public.be_push_claim(uuid,jsonb) from public,anon,authenticated;
grant execute on function public.be_push_claim(uuid,jsonb) to service_role;
create function be_internal.enqueue_push(person uuid) returns void language plpgsql security definer set search_path='' as $$
declare job uuid;
begin
 delete from be_internal.push_jobs where created<now()-interval '2 minutes';
 insert into be_internal.push_jobs(recipient) values(person) returning ticket into job;
 perform net.http_post(url:='https://okzpfhjdckmoawmwmydu.supabase.co/functions/v1/be-notify',body:=jsonb_build_object('ticket',job),timeout_milliseconds:=15000);
end $$;
revoke all on function be_internal.enqueue_push(uuid) from public,anon,authenticated;
create function be_internal.notice_push() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if new.kind<>'refresh' and exists(select from be_internal.push_devices where player=new.recipient) then perform be_internal.enqueue_push(new.recipient); end if;
 return new;
exception when others then return new;
end $$;
create trigger be_notice_push after insert on public.be_notices for each row execute function be_internal.notice_push();
select be_internal.enqueue_push(null);
alter table public.be_presence add column playing text;
create or replace function public.be_playing(game_id text) returns void language plpgsql security definer set search_path='' as $$
declare me uuid:=auth.uid(); title_now text;
begin
 if me is null or (auth.jwt()->>'is_anonymous') is distinct from 'false' then raise exception 'account_required'; end if;
 if game_id is not null then
  select title into title_now from public.be_games where released and slug=game_id;
  if title_now is null then raise exception 'not_released';end if;
 end if;
 perform 1 from be_internal.members where id=me and show_online for update;
 if found and exists(select from be_internal.links where accepted and me in(sender,recipient)) then
  insert into public.be_presence(member_id,active_until,playing) values(me,now()+interval '90 seconds',title_now)
  on conflict(member_id) do update set active_until=excluded.active_until,playing=excluded.playing where public.be_presence.active_until<now()+interval '55 seconds' or public.be_presence.playing is distinct from excluded.playing;
 end if;
end $$;
revoke all on function public.be_playing(text) from public,anon;
grant execute on function public.be_playing(text) to authenticated;
create or replace function public.be_pulse() returns void language sql security definer set search_path='' as $$select public.be_playing(null)$$;
create function be_internal.be_clear_game() returns trigger language plpgsql set search_path='' as $$
begin if new.active_until<=now() then new.playing:=null; end if;return new;end $$;
create trigger be_presence_clear before update on public.be_presence for each row execute function be_internal.be_clear_game();