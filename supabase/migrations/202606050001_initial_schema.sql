create extension if not exists "pgcrypto";

create table if not exists public.game_sessions (
  id uuid primary key default gen_random_uuid(),
  userid uuid not null references auth.users(id) on delete cascade,
  score integer not null check (score >= 0),
  highest_tile integer not null check (highest_tile >= 0),
  moves integer not null check (moves >= 0),
  duration integer not null check (duration >= 0),
  created_at timestamptz not null default now()
);

create table if not exists public.user_stats (
  userid uuid primary key references auth.users(id) on delete cascade,
  best_score integer not null default 0 check (best_score >= 0),
  best_tile integer not null default 0 check (best_tile >= 0),
  total_games integer not null default 0 check (total_games >= 0),
  total_moves integer not null default 0 check (total_moves >= 0),
  total_play_time integer not null default 0 check (total_play_time >= 0),
  updated_at timestamptz not null default now()
);

create table if not exists public.daily_challenge (
  challenge_date date primary key,
  seed text not null,
  initial_board integer[] not null check (array_length(initial_board, 1) = 16),
  created_at timestamptz not null default now()
);

create index if not exists game_sessions_userid_created_at_idx
  on public.game_sessions (userid, created_at desc);

create index if not exists game_sessions_created_at_score_idx
  on public.game_sessions (created_at desc, score desc);

create index if not exists game_sessions_score_idx
  on public.game_sessions (score desc);

alter table public.game_sessions enable row level security;
alter table public.user_stats enable row level security;
alter table public.daily_challenge enable row level security;

drop policy if exists "Users can read own game sessions" on public.game_sessions;
create policy "Users can read own game sessions"
  on public.game_sessions
  for select
  to authenticated
  using (auth.uid() = userid);

drop policy if exists "Users can insert own game sessions" on public.game_sessions;
create policy "Users can insert own game sessions"
  on public.game_sessions
  for insert
  to authenticated
  with check (auth.uid() = userid);

drop policy if exists "Users can read own stats" on public.user_stats;
create policy "Users can read own stats"
  on public.user_stats
  for select
  to authenticated
  using (auth.uid() = userid);

drop policy if exists "Users can insert own stats" on public.user_stats;
create policy "Users can insert own stats"
  on public.user_stats
  for insert
  to authenticated
  with check (auth.uid() = userid);

drop policy if exists "Users can update own stats" on public.user_stats;
create policy "Users can update own stats"
  on public.user_stats
  for update
  to authenticated
  using (auth.uid() = userid)
  with check (auth.uid() = userid);

drop policy if exists "Anyone can read daily challenge" on public.daily_challenge;
create policy "Anyone can read daily challenge"
  on public.daily_challenge
  for select
  to anon, authenticated
  using (true);

-- No anon/authenticated insert/update/delete policies are created for daily_challenge.
-- Supabase service_role bypasses RLS and is the only writer used by the cron route.

grant usage on schema public to anon, authenticated;
grant select, insert on public.game_sessions to authenticated;
grant select, insert, update on public.user_stats to authenticated;
grant select on public.daily_challenge to anon, authenticated;
