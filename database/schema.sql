-- Reference for a clean schema. Already applied on EDGY. No personal data.
create table public.be_profiles (
 user_id uuid primary key references auth.users(id) on delete cascade,
 created_at timestamptz not null default now()
);
create table public.be_games (
 slug text primary key, title text not null, released boolean not null default false
);
create table public.be_progress (
 user_id uuid references public.be_profiles(user_id) on delete cascade,
 game_slug text references public.be_games(slug), xp bigint not null default 0 check(xp>=0),
 primary key(user_id,game_slug)
);
create table public.be_achievements (
 game_slug text references public.be_games(slug), code text, title text not null,
 primary key(game_slug,code)
);
create table public.be_unlocks (
 user_id uuid references public.be_profiles(user_id) on delete cascade,
 game_slug text, code text, unlocked_at timestamptz not null default now(),
 primary key(user_id,game_slug,code),
 foreign key(game_slug,code) references public.be_achievements(game_slug,code)
);
create index be_unlocks_game_idx on public.be_unlocks(game_slug,code);
create index be_progress_game_idx on public.be_progress(game_slug);
alter table public.be_profiles enable row level security;
revoke all on public.be_profiles from public,anon,authenticated;
grant select on public.be_profiles to authenticated;
create policy read_profiles on public.be_profiles for select to authenticated using (user_id=(select auth.uid()));
alter table public.be_games enable row level security;
revoke all on public.be_games from public,anon,authenticated;
grant select on public.be_games to authenticated;
create policy read_games on public.be_games for select to authenticated using (released);
alter table public.be_progress enable row level security;
revoke all on public.be_progress from public,anon,authenticated;
grant select on public.be_progress to authenticated;
create policy read_progress on public.be_progress for select to authenticated using (user_id=(select auth.uid()));
alter table public.be_achievements enable row level security;
revoke all on public.be_achievements from public,anon,authenticated;
grant select on public.be_achievements to authenticated;
create policy read_achievements on public.be_achievements for select to authenticated using (exists (select 1 from public.be_games where slug=game_slug and released));
alter table public.be_unlocks enable row level security;
revoke all on public.be_unlocks from public,anon,authenticated;
grant select on public.be_unlocks to authenticated;
create policy read_unlocks on public.be_unlocks for select to authenticated using (user_id=(select auth.uid()));
grant select on public.be_games to anon;
create policy guest_games on public.be_games for select to anon using (released);
alter policy read_profiles on public.be_profiles using (user_id=(select auth.uid()) and ((select auth.jwt())->>'is_anonymous')='false');
alter policy read_progress on public.be_progress using (user_id=(select auth.uid()) and ((select auth.jwt())->>'is_anonymous')='false');
alter policy read_unlocks on public.be_unlocks using (user_id=(select auth.uid()) and ((select auth.jwt())->>'is_anonymous')='false');
insert into public.be_games(slug,title) values ('cartas-contra-tugas','Cartas Contra Tugas'),
('alibi','EDGY Alibi'),
('underground','EDGY Underground'),
('chess','Xadrez'),
('checkers','Damas'),
('poker','Poker'),
('daily-word','Wordle'),
('semantica','Contexto'),
('barricade','Barricade'),
('crossing','Crossy Road'),
('boost','Jetpack Joyride'),
('sueca','Sueca'),
('impostor','Impostor'),
('vira','UNO'),
('sketch','Sketch'),
('stop','Stop'),
('quiz','Quiz'),
('billiards','Bilhar'),
('naval-battle','Batalha Naval'),
('prison','EDGY Prison'),
('exploding-kittens','Exploding Kittens'),
('codigo-secreto','Código Secreto');
