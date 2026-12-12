-- ============================================================
--  Global arcade leaderboard
--  Run in the Supabase SQL Editor. Safe to run more than once.
-- ============================================================
--
--  Separate from game_saves on purpose. A save is private to one account and
--  its policies say exactly that; a score is meant to be seen by strangers.
--  Putting both in one table would mean one set of policies trying to be
--  private and public at once, which is how a save leaks.
--
--  One row per account per game per mode — the player's best, not every
--  attempt. A leaderboard wants "who is best at this", and keeping every run
--  would mean one good player filling the top ten on their own.
--
--  On honesty: scores arrive from the player's browser, so a determined
--  person can post one they did not earn. Requiring an account is what makes
--  that worth something — a forged score has a name attached, the ceilings
--  below throw out the absurd ones, and is_hidden lets an admin remove what
--  gets through. It is deterrence and cleanup, not proof. The only real proof
--  would be simulating each run server-side, which these games are not built
--  for.

create table if not exists public.game_scores (
  user_id     uuid not null references public.profiles(id) on delete cascade,
  game        text not null,
  mode        text not null,
  score       integer not null check (score >= 0),
  -- whatever the game wants to show beside the number: streak, round, stage
  detail      jsonb,
  is_hidden   boolean not null default false,
  achieved_at timestamptz not null default now(),
  primary key (user_id, game, mode)
);

-- The board reads by (game, mode) ordered on score, so index exactly that.
create index if not exists game_scores_board_idx
  on public.game_scores (game, mode, score desc);

alter table public.game_scores enable row level security;

-- No public read policy on the table itself. The board is served by the
-- security-definer function below, which is what lets it join profiles for a
-- display name without exposing profiles, and filter hidden and banned rows
-- centrally rather than trusting every caller to remember.
drop policy if exists "players read their own scores" on public.game_scores;
create policy "players read their own scores" on public.game_scores
  for select using (user_id = auth.uid());

drop policy if exists "players post their own scores" on public.game_scores;
create policy "players post their own scores" on public.game_scores
  for insert with check (user_id = auth.uid());

drop policy if exists "players improve their own scores" on public.game_scores;
create policy "players improve their own scores" on public.game_scores
  for update using (user_id = auth.uid()) with check (user_id = auth.uid());

-- ------------------------------------------------------------
--  Ceilings
-- ------------------------------------------------------------
--  A second line of defence behind the per-game limits in
--  app/api/games/scores/route.ts. The API knows each game's real ceiling and
--  is the place to tune; this one only exists so that a row written by any
--  other path still cannot be a billion.
alter table public.game_scores drop constraint if exists game_scores_sane;
alter table public.game_scores add constraint game_scores_sane
  check (score <= 100000000);

-- ------------------------------------------------------------
--  The public board
-- ------------------------------------------------------------
--  Security definer because the policies above deliberately hide everyone
--  else's rows — the same reason attendance_counts() exists in 020.
--
--  Returns the top `p_limit` of every (game, mode) in one call. The page
--  draws seven games with up to four modes each, and twenty-eight round
--  trips to render one page is not a page worth having.
create or replace function public.game_leaderboards(p_limit int default 10)
returns table (
  game         text,
  mode         text,
  rank         bigint,
  display_name text,
  avatar_url   text,
  score        integer,
  detail       jsonb,
  achieved_at  timestamptz
)
language sql
stable
security definer
set search_path = public
as $$
  with ranked as (
    select
      s.game,
      s.mode,
      row_number() over (
        partition by s.game, s.mode
        order by s.score desc, s.achieved_at asc
      ) as rank,
      p.display_name,
      coalesce(p.avatar_url, p.google_avatar_url) as avatar_url,
      s.score,
      s.detail,
      s.achieved_at
    from public.game_scores s
    join public.profiles p on p.id = s.user_id
    where s.is_hidden = false
      and p.is_banned = false
  )
  select game, mode, rank, display_name, avatar_url, score, detail, achieved_at
  from ranked
  where rank <= greatest(1, least(p_limit, 100))
  order by game, mode, rank;
$$;

grant execute on function public.game_leaderboards(int) to anon, authenticated;

--  How many people are on the board at all, for the page's summary line.
create or replace function public.game_score_totals()
returns table (players bigint, runs bigint, games bigint)
language sql
stable
security definer
set search_path = public
as $$
  select
    count(distinct s.user_id) as players,
    count(*)                  as runs,
    count(distinct s.game)    as games
  from public.game_scores s
  join public.profiles p on p.id = s.user_id
  where s.is_hidden = false and p.is_banned = false;
$$;

grant execute on function public.game_score_totals() to anon, authenticated;
