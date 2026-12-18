begin;
do $$
declare ids uuid[]:=array[gen_random_uuid(),gen_random_uuid(),gen_random_uuid()]; u uuid; room uuid; v jsonb; judge uuid; x jsonb; p uuid;
begin
 foreach u in array ids loop
 insert into auth.users(id) values(u);
 insert into public.be_profiles(user_id) values(u);
 insert into be_internal.members(id,nickname) values(u,left(u::text,8));
 end loop;
 insert into be_internal.lobbies(owner_id,game) values(ids[1],'cartas-contra-tugas') returning id into room;
 insert into be_internal.seats select z,room from unnest(ids) z;
 perform set_config('request.jwt.claims',jsonb_build_object('sub',ids[1],'is_anonymous',false)::text,true);
 v:=public.be_cards('packs','{"packs":["adult","dark","filter","tugas"]}');
 if jsonb_array_length(v->'packs')<>4 then raise exception 'packs';end if;
 v:=public.be_cards('start');judge:=(v->>'judgeId')::uuid;
 for r in 1..13 loop
 foreach u in array ids loop
 perform set_config('request.jwt.claims',jsonb_build_object('sub',u,'is_anonymous',false)::text,true);
 v:=public.be_cards();
 if u<>judge then
  if jsonb_array_length(v->'hand')<>7 then raise exception 'hand';end if;
  v:=public.be_cards('submit',jsonb_build_object('cardId',v#>>'{hand,0,id}'));
  if jsonb_array_length(v->'entries')<>0 then raise exception 'leak';end if;
 end if;
 end loop;
 perform set_config('request.jwt.claims',jsonb_build_object('sub',judge,'is_anonymous',false)::text,true);
 v:=public.be_cards();
 if jsonb_array_length(v->'entries')<>2 or v#>'{entries,0}' ? 'owner' then raise exception 'anonymous';end if;
 v:=public.be_cards('pick',jsonb_build_object('cardId',v#>>'{entries,0,id}'));
 if v->>'phase'='finished' then
 if (select count(*) from be_internal.matches where player=any(ids))<>3 then raise exception 'history';end if;
 return;
 end if;
 perform set_config('request.jwt.claims',jsonb_build_object('sub',ids[1],'is_anonymous',false)::text,true);
 v:=public.be_cards('next');judge:=(v->>'judgeId')::uuid;
 end loop;
 raise exception 'no winner';
end $$;
rollback;
