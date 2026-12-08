-- ============================================================
--  Games I've Attended
--  Run in the Supabase SQL Editor. Safe to run more than once.
--
--  One row per fan per game: where they sat, who they were with, what they
--  thought of it, and what they remember. The notes are the point of the
--  feature and they are private — a person writing about the day they went
--  with their father is not writing a review.
--
--  What IS public is the tally: how many fans have logged a given game. That
--  is served by a security-definer function further down, because row-level
--  security would otherwise make it impossible to count rows you cannot see.
-- ============================================================

create table if not exists public.game_attendance (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,

  sport       text not null check (sport in ('football', 'basketball')),
  /*
   * history_games.slug, deliberately WITHOUT a foreign key.
   *
   * The season SQL files rebuild a season by deleting its games and
   * inserting them again — the basketball file does exactly that. A cascade
   * would take every fan's memory of those games with it, and a restrict
   * would block the rebuild. A plain text slug costs an orphan if a game is
   * ever renamed, which is recoverable; the alternative is not.
   */
  game_slug   text not null,

  -- Where they sat. Free text, because a seat at Michigan Stadium, at
  -- Crisler and at the Rose Bowl are not written the same way.
  section     text,
  row_label   text,
  seat        text,

  companions  text,                       -- "Dad and my brother"
  rating      smallint check (rating between 1 and 5),
  notes       text,

  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),

  -- One entry per person per game; logging it twice is an edit, not a second
  -- row. This is also what lets the form upsert.
  unique (user_id, sport, game_slug)
);

create index if not exists game_attendance_user_idx
  on public.game_attendance (user_id, sport, created_at desc);
create index if not exists game_attendance_game_idx
  on public.game_attendance (sport, game_slug);

alter table public.game_attendance enable row level security;

-- Only the owner, for everything. There is no public read policy on this
-- table at all; the tally below is the only thing anyone else can learn.
drop policy if exists "fans read their own attendance" on public.game_attendance;
create policy "fans read their own attendance" on public.game_attendance
  for select using (auth.uid() = user_id);

drop policy if exists "fans write their own attendance" on public.game_attendance;
create policy "fans write their own attendance" on public.game_attendance
  for insert with check (auth.uid() = user_id);

drop policy if exists "fans edit their own attendance" on public.game_attendance;
create policy "fans edit their own attendance" on public.game_attendance
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "fans delete their own attendance" on public.game_attendance;
create policy "fans delete their own attendance" on public.game_attendance
  for delete using (auth.uid() = user_id);

-- Keep updated_at honest.
create or replace function public.touch_attendance()
returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end $$;

drop trigger if exists on_game_attendance_update on public.game_attendance;
create trigger on_game_attendance_update before update on public.game_attendance
  for each row execute function public.touch_attendance();

-- ------------------------------------------------------------- the tally
--
-- "47 fans logged this game", without anyone learning who they are.
--
-- security definer because the policies above deliberately hide every row
-- from everyone but its owner, so a normal count would come back as the
-- caller's own rows and nothing else. The function returns counts and
-- nothing else — no user ids, no notes, no seats — and takes the slugs it
-- is asked about rather than exposing the table.
create or replace function public.attendance_counts(p_sport text, p_slugs text[])
returns table (game_slug text, fans bigint)
language sql
stable
security definer
set search_path = public
as $$
  select a.game_slug, count(*)::bigint
    from public.game_attendance a
   where a.sport = p_sport
     and a.game_slug = any(p_slugs)
   group by a.game_slug
$$;

revoke all on function public.attendance_counts(text, text[]) from public;
grant execute on function public.attendance_counts(text, text[]) to anon, authenticated;

-- How many fans have logged anything at all, for the promotional box on the
-- history hubs. Same reasoning, same shape.
create or replace function public.attendance_totals()
returns table (sport text, entries bigint, fans bigint)
language sql
stable
security definer
set search_path = public
as $$
  select a.sport, count(*)::bigint, count(distinct a.user_id)::bigint
    from public.game_attendance a
   group by a.sport
$$;

revoke all on function public.attendance_totals() from public;
grant execute on function public.attendance_totals() to anon, authenticated;
