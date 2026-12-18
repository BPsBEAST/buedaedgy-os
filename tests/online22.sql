begin;
insert into public.be_games(slug,title,released) values('checkers','Damas',true) on conflict(slug) do nothing;
do $$
declare ids uuid[]:=array[gen_random_uuid(),gen_random_uuid(),gen_random_uuid()];u uuid;rid uuid;v jsonb;w jsonb;
begin
 foreach u in array ids loop
   insert into auth.users(id) values(u);
   insert into public.be_profiles(user_id) values(u);
   insert into be_internal.members(id,nickname) values(u,left(u::text,8));
 end loop;
 insert into be_internal.lobbies(owner_id,game) values(ids[1],'checkers') returning id into rid;
 insert into be_internal.seats values(ids[1],rid),(ids[2],rid);
 begin insert into be_internal.seats values(ids[3],rid);raise exception 'cap missing';exception when others then if sqlerrm='cap missing' then raise;end if;end;
 perform set_config('request.jwt.claims','{"role":"service_role"}',true);
 v:=public.be_game_worker(ids[1],'checkers');
 if v->>'version'<>'0' or jsonb_array_length(v->'roster')<>2 then raise exception 'snapshot';end if;
 w:=public.be_game_worker(ids[1],'checkers',0,v->'roster','{"phase":"play"}');
 if w->>'version'<>'1' then raise exception 'save';end if;
 w:=public.be_game_worker(ids[2],'checkers',0,v->'roster','{"phase":"play"}');
 if w->>'error'<>'conflict' then raise exception 'CAS';end if;
 w:=public.be_game_worker(ids[3],'checkers');
 if w->>'error'<>'room' then raise exception 'membership';end if;
 if has_function_privilege('authenticated','public.be_game_worker(uuid,text,bigint,jsonb,jsonb,text,uuid)','execute') then raise exception 'privilege';end if;
 update be_internal.lobbies set game=null where id=rid;
 if exists(select from be_internal.game_sessions where lobby=rid) then raise exception 'reset';end if;
end $$;
rollback;
