create schema be_internal;
revoke all on schema be_internal from public,anon,authenticated;
create table be_internal.members(
 id uuid primary key references public.be_profiles(user_id) on delete cascade,
 tag text unique not null default substr(replace(gen_random_uuid()::text,'-',''),1,16),
 nickname text not null default 'Jogador', icon text not null default '◆',
 invites boolean not null default false, styled boolean not null default false,
 connected boolean not null default false, sent_at timestamptz);
create table be_internal.links(
 token uuid primary key default gen_random_uuid(),
 sender uuid not null references be_internal.members on delete cascade,
 recipient uuid not null references be_internal.members on delete cascade,
 accepted boolean not null default false, check(sender<>recipient));
create unique index be_pair on be_internal.links(least(sender,recipient),greatest(sender,recipient));
create index be_sender on be_internal.links(sender);
create index be_receiver on be_internal.links(recipient);
create function public.be_dashboard(op text default 'read', payload jsonb default '{}')
returns jsonb language plpgsql security definer set search_path='' as $$
declare me uuid:=auth.uid(); target uuid; nick text:=trim(payload->>'name'); avatar text:=payload->>'icon';
begin
 if me is null or (auth.jwt()->>'is_anonymous') is distinct from 'false' then raise exception 'account_required'; end if;
 insert into public.be_profiles(user_id) values(me) on conflict(user_id) do nothing;
 insert into be_internal.members(id) values(me) on conflict do nothing;
 if op='save' then
  if coalesce(length(nick),0) not between 1 and 24 or nick ~ '[[:cntrl:]]' or coalesce(avatar,'') not in ('◆','★','♛','⚡','☾','♠') then raise exception 'bad_profile'; end if;
  update be_internal.members set nickname=nick,icon=avatar,invites=(payload->>'invites')::boolean,styled=true where id=me;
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
 elsif op<>'read' then raise exception 'bad_operation';
 end if;
 return (select jsonb_build_object('name',nickname,'icon',icon,'code',tag,'invites',invites,
 'badges',jsonb_build_array(styled,connected),
 'xp',case when styled then 25 else 0 end + case when connected then 50 else 0 end +
 (select coalesce(sum(xp),0) from public.be_progress p join public.be_games g on g.slug=p.game_slug where g.released and p.user_id=me),
 'games',(select jsonb_agg(a.title) from public.be_unlocks u join public.be_achievements a using(game_slug,code) join public.be_games g on g.slug=u.game_slug where g.released and u.user_id=me),
 'friends',(select jsonb_agg(jsonb_build_object('token',l.token,'name',m.nickname,'icon',m.icon,'accepted',l.accepted,'incoming',l.recipient=me))
 from be_internal.links l join be_internal.members m on m.id=case when l.sender=me then l.recipient else l.sender end where me in(l.sender,l.recipient)))
 from be_internal.members where id=me);
end $$;
revoke all on function public.be_dashboard(text,jsonb) from public,anon;
grant execute on function public.be_dashboard(text,jsonb) to authenticated;

-- Hardening applied after initial deployment. Run only on a fresh install after schema.sql.
alter table be_internal.members enable row level security;
alter table be_internal.links enable row level security;
revoke all on be_internal.members,be_internal.links from public,anon,authenticated;
revoke all on schema be_internal from public,anon,authenticated;
revoke execute on function public.be_dashboard(text,jsonb) from public,anon;
alter policy read_achievements on public.be_achievements using (((select auth.jwt())->>'is_anonymous')='false' and exists(select from public.be_games g where g.slug=game_slug and g.released));
alter policy read_games on public.be_games using (released and ((select auth.jwt())->>'is_anonymous')='false');
