-- Apply once after profile.sql. Already applied to EDGY.
do $$begin
 if (select md5(prosrc) from pg_proc where oid='public.be_dashboard(text,jsonb)'::regprocedure)<>'837925b8601dfdd3e9efcf228c62fec1' then raise exception 'unexpected dashboard revision';end if;
end $$;
alter table be_internal.members add column share_stats boolean not null default false;
create table public.be_notices(
 id uuid primary key default gen_random_uuid(),
 recipient uuid not null references be_internal.members(id) on delete cascade,
 kind text not null check(kind in ('invite','accepted','profile','friendship','refresh')),
 link uuid, created_at timestamptz not null default clock_timestamp(), seen boolean not null default false);
create index be_notices_recent on public.be_notices(recipient,created_at desc);
alter table public.be_notices enable row level security;
revoke all on public.be_notices from public,anon,authenticated;
grant select on public.be_notices to authenticated;
create policy read_my_notices on public.be_notices for select to authenticated using(recipient=(select auth.uid()) and ((select auth.jwt())->>'is_anonymous')='false');
alter publication supabase_realtime add table public.be_notices;
create function be_internal.push_notice(who uuid,event_type text,relation uuid default null)
returns void language plpgsql set search_path='' as $$
begin
 insert into public.be_notices(recipient,kind,link,seen) values(who,event_type,relation,event_type='refresh');
 delete from public.be_notices where id in(select id from public.be_notices where recipient=who order by created_at desc offset 50);
end $$;
revoke all on function be_internal.push_notice(uuid,text,uuid) from public,anon,authenticated;
create function be_internal.on_link() returns trigger language plpgsql set search_path='' as $$
begin
 if tg_op='INSERT' then perform be_internal.push_notice(new.recipient,'invite',new.token);
 elsif tg_op='UPDATE' and new.accepted and not old.accepted then
  delete from public.be_notices where recipient=new.recipient and link=new.token;
  perform be_internal.push_notice(new.sender,'accepted',new.token);
  perform be_internal.push_notice(new.recipient,'friendship',new.token);
 elsif tg_op='DELETE' then
  delete from public.be_notices where link=old.token and recipient in(old.sender,old.recipient);
  if exists(select from be_internal.members where id=old.sender) then perform be_internal.push_notice(old.sender,'refresh');end if;
  if exists(select from be_internal.members where id=old.recipient) then perform be_internal.push_notice(old.recipient,'refresh');end if;
 end if;
 return null;
end $$;
create trigger be_link_events after insert or update or delete on be_internal.links for each row execute function be_internal.on_link();
create function be_internal.on_profile() returns trigger language plpgsql set search_path='' as $$
begin
 perform be_internal.push_notice(new.id,'profile');
 return null;
end $$;
create trigger be_profile_event after update of styled on be_internal.members for each row when(new.styled and not old.styled) execute function be_internal.on_profile();
create or replace function public.be_dashboard(op text default 'read', payload jsonb default '{}')
returns jsonb language plpgsql security definer set search_path='' as $$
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
 return (select jsonb_build_object('shareStats',share_stats,'notices',(select jsonb_agg(jsonb_build_object('id',n.id,'kind',n.kind,'link',n.link,'seen',n.seen,'at',n.created_at) order by n.created_at desc) from public.be_notices n where n.recipient=me and n.kind<>'refresh'),
 'name',nickname,'icon',icon,'code',tag,'online',show_online,'self',me,
 'photo',(select updated_at from storage.objects where bucket_id='buedaedgy-avatars' and name=me::text||'.webp'),
 'since',(select created_at from public.be_profiles where user_id=me),
 'played',(select count(*) from public.be_progress p join public.be_games g on g.slug=p.game_slug where g.released and p.user_id=me),'invites',invites,
 'badges',jsonb_build_array(styled,connected),
 'xp',case when styled then 25 else 0 end + case when connected then 50 else 0 end +
 (select coalesce(sum(xp),0) from public.be_progress p join public.be_games g on g.slug=p.game_slug where g.released and p.user_id=me),
 'games',(select jsonb_agg(a.title) from public.be_unlocks u join public.be_achievements a using(game_slug,code) join public.be_games g on g.slug=u.game_slug where g.released and u.user_id=me),
 'friends',(select jsonb_agg(jsonb_build_object('token',l.token,'stats',case when l.accepted and m.share_stats then jsonb_build_object(
 'xp',(case when m.styled then 25 else 0 end)+(case when m.connected then 50 else 0 end)+(select coalesce(sum(xp),0) from public.be_progress p join public.be_games g on g.slug=p.game_slug where g.released and p.user_id=m.id),
 'earned',m.styled::int+m.connected::int+(select count(*) from public.be_unlocks u join public.be_games g on g.slug=u.game_slug where g.released and u.user_id=m.id),
 'played',(select count(*) from public.be_progress p join public.be_games g on g.slug=p.game_slug where g.released and p.user_id=m.id)) end,'id',case when l.accepted then m.id end,
 'photo',case when l.accepted then (select updated_at from storage.objects where bucket_id='buedaedgy-avatars' and name=m.id::text||'.webp') end,'name',m.nickname,'icon',m.icon,'accepted',l.accepted,'incoming',l.recipient=me))
 from be_internal.links l join be_internal.members m on m.id=case when l.sender=me then l.recipient else l.sender end where me in(l.sender,l.recipient)))
 from be_internal.members where id=me);
end $$;

