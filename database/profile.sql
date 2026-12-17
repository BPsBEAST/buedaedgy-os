-- Apply once after schema.sql and community.sql. Already applied on EDGY.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('buedaedgy-avatars','buedaedgy-avatars',false,65536,array['image/webp']);

alter table be_internal.members add column show_online boolean not null default false;
create function be_internal.can_view_os(target text) returns boolean language sql stable security definer set search_path='' as $$
 select (auth.jwt()->>'is_anonymous')='false' and (target=auth.uid()::text or exists(
 select from be_internal.links where accepted and ((sender=auth.uid() and recipient::text=target) or (recipient=auth.uid() and sender::text=target))));
$$;
revoke all on function be_internal.can_view_os(text) from public,anon;
grant execute on function be_internal.can_view_os(text) to authenticated;
create policy os_photo_read on storage.objects for select to authenticated using
(bucket_id='buedaedgy-avatars' and be_internal.can_view_os(split_part(name,'.',1)));
create policy os_photo_insert on storage.objects for insert to authenticated with check
(bucket_id='buedaedgy-avatars' and name=(select auth.uid())::text||'.webp' and ((select auth.jwt())->>'is_anonymous')='false');
create policy os_photo_update on storage.objects for update to authenticated using
(bucket_id='buedaedgy-avatars' and name=(select auth.uid())::text||'.webp' and ((select auth.jwt())->>'is_anonymous')='false');
create policy os_photo_delete on storage.objects for delete to authenticated using
(bucket_id='buedaedgy-avatars' and name=(select auth.uid())::text||'.webp' and ((select auth.jwt())->>'is_anonymous')='false');
create table public.be_presence(
 member_id uuid primary key references be_internal.members(id) on delete cascade,
 active_until timestamptz not null);
alter table public.be_presence enable row level security;
revoke all on public.be_presence from public,anon,authenticated;
grant select on public.be_presence to authenticated;
create policy os_friends_online on public.be_presence for select to authenticated using (be_internal.can_view_os(member_id::text));
alter publication supabase_realtime add table public.be_presence;
create function public.be_pulse() returns void language plpgsql security definer set search_path='' as $$
declare me uuid:=auth.uid();
begin
 if (auth.jwt()->>'is_anonymous') is distinct from 'false' then raise exception 'account_required'; end if;
 perform 1 from be_internal.members where id=me and show_online for update;
 if found and exists(select from be_internal.links where accepted and me in (sender,recipient)) then
 insert into public.be_presence values(me,now()+interval '90 seconds')
 on conflict(member_id) do update set active_until=excluded.active_until where public.be_presence.active_until<now()+interval '55 seconds';
 end if;
end $$;
revoke all on function public.be_pulse() from public,anon;
grant execute on function public.be_pulse() to authenticated;
create or replace function public.be_dashboard(op text default 'read', payload jsonb default '{}')
returns jsonb language plpgsql security definer set search_path='' as $$
declare me uuid:=auth.uid(); target uuid; nick text:=trim(payload->>'name'); avatar text:=payload->>'icon';
begin
 if me is null or (auth.jwt()->>'is_anonymous') is distinct from 'false' then raise exception 'account_required'; end if;
 insert into public.be_profiles(user_id) values(me) on conflict(user_id) do nothing;
 insert into be_internal.members(id) values(me) on conflict do nothing;
 if op='save' then
  if coalesce(length(nick),0) not between 1 and 24 or nick ~ '[[:cntrl:]]' or coalesce(avatar,'') not in ('◆','★','♛','⚡','☾','♠') then raise exception 'bad_profile'; end if;
  update be_internal.members set nickname=nick,icon=avatar,invites=(payload->>'invites')::boolean,styled=true,show_online=coalesce((payload->>'online')::boolean,show_online) where id=me;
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
 elsif op<>'read' then raise exception 'bad_operation';
 end if;
 return (select jsonb_build_object('name',nickname,'icon',icon,'code',tag,'online',show_online,'self',me,
 'photo',(select updated_at from storage.objects where bucket_id='buedaedgy-avatars' and name=me::text||'.webp'),
 'since',(select created_at from public.be_profiles where user_id=me),
 'played',(select count(*) from public.be_progress p join public.be_games g on g.slug=p.game_slug where g.released and p.user_id=me),'invites',invites,
 'badges',jsonb_build_array(styled,connected),
 'xp',case when styled then 25 else 0 end + case when connected then 50 else 0 end +
 (select coalesce(sum(xp),0) from public.be_progress p join public.be_games g on g.slug=p.game_slug where g.released and p.user_id=me),
 'games',(select jsonb_agg(a.title) from public.be_unlocks u join public.be_achievements a using(game_slug,code) join public.be_games g on g.slug=u.game_slug where g.released and u.user_id=me),
 'friends',(select jsonb_agg(jsonb_build_object('token',l.token,'id',case when l.accepted then m.id end,
 'photo',case when l.accepted then (select updated_at from storage.objects where bucket_id='buedaedgy-avatars' and name=m.id::text||'.webp') end,'name',m.nickname,'icon',m.icon,'accepted',l.accepted,'incoming',l.recipient=me))
 from be_internal.links l join be_internal.members m on m.id=case when l.sender=me then l.recipient else l.sender end where me in(l.sender,l.recipient)))
 from be_internal.members where id=me);
end $$;
