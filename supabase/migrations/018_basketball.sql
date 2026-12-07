-- ============================================================
--  History — basketball
--  Run in the Supabase SQL Editor. Safe to run more than once.
--
--  The history tables were built for football and are the right shape for
--  basketball too: a season has a record, a game has a score, a site and an
--  opponent, a coach has a span. What they lacked was any way to say which
--  sport a row belongs to, so this adds one column to each and defaults it
--  to 'football' — every existing row is football, and nothing already
--  written has to change.
--
--  What this deliberately does NOT do is touch history_games.slug, which
--  stays globally unique rather than becoming unique per sport. Dropping and
--  recreating that constraint would break every `on conflict (slug)` in the
--  season SQL files that have not been run yet. Basketball game slugs carry a
--  full date ("2026-04-06-uconn") where football's carry a season
--  ("2026-ohio-state"), so the two can't collide anyway.
-- ============================================================

-- ---------------------------------------------------------------- the column
alter table public.history_pages
  add column if not exists sport text not null default 'football';
alter table public.history_entries
  add column if not exists sport text not null default 'football';
alter table public.history_games
  add column if not exists sport text not null default 'football';
alter table public.history_coaches
  add column if not exists sport text not null default 'football';

do $$
begin
  -- Named constraints, added separately, so re-running is safe and a future
  -- sport is one line rather than a schema rewrite.
  if not exists (select 1 from pg_constraint where conname = 'history_pages_sport_check') then
    alter table public.history_pages
      add constraint history_pages_sport_check check (sport in ('football', 'basketball'));
  end if;
  if not exists (select 1 from pg_constraint where conname = 'history_entries_sport_check') then
    alter table public.history_entries
      add constraint history_entries_sport_check check (sport in ('football', 'basketball'));
  end if;
  if not exists (select 1 from pg_constraint where conname = 'history_games_sport_check') then
    alter table public.history_games
      add constraint history_games_sport_check check (sport in ('football', 'basketball'));
  end if;
  if not exists (select 1 from pg_constraint where conname = 'history_coaches_sport_check') then
    alter table public.history_coaches
      add constraint history_coaches_sport_check check (sport in ('football', 'basketball'));
  end if;
end $$;

-- ------------------------------------------------- basketball-only game bits
--
-- A basketball season has preseason exhibitions that are played, written
-- about and then excluded from the record. A flag is the only honest way to
-- store them: leaving them out loses the games, and counting them makes a
-- 37-3 season read 38-4.
alter table public.history_games
  add column if not exists is_exhibition boolean not null default false;

-- "Big Ten", "NCAA Tournament — Elite Eight", "Players Era Championship —
-- Final". postseason already exists but means the narrower thing (a bowl, a
-- conference title game), and the football pages read it that way, so the
-- full label gets its own column.
alter table public.history_games
  add column if not exists stage text;

-- "OT", "2OT". Football kept this inside the score text; a basketball game
-- log wants to be able to count them.
alter table public.history_games
  add column if not exists overtime text;

-- ---------------------------------------------------------------- the indexes
create index if not exists history_games_sport_season_idx
  on public.history_games (sport, season desc, game_no);
create index if not exists history_games_sport_opponent_idx
  on public.history_games (sport, opponent_slug, season desc);
create index if not exists history_coaches_sport_idx
  on public.history_coaches (sport, tenure_from desc);
create index if not exists history_entries_sport_idx
  on public.history_entries (sport, year desc);

-- -------------------------------------------------------- the landing pages
--
-- Slugs are prefixed rather than reusing 'seasons' / 'results' / 'coaches',
-- because history_pages.slug is globally unique and the football pages own
-- those three. The routes are /history/basketball/..., so the slug is an
-- internal key and never appears in a URL.
alter table public.history_pages drop constraint if exists history_pages_kind_check;
alter table public.history_pages
  add constraint history_pages_kind_check
  check (kind in ('season', 'rivalry', 'coach'));

insert into public.history_pages (slug, sport, kind, title, subtitle, kicker, intro_html, sort_order)
values
  (
    'basketball-seasons', 'basketball', 'season',
    'Every Michigan Basketball Season',
    'Year by year through the program, from the first tip to the most recent banner.',
    'Season by season',
    '<p>A record of every Michigan men''s basketball season — the record, the conference finish, how the postseason ended and what the year was about.</p>',
    20
  ),
  (
    'basketball-results', 'basketball', 'season',
    'Every Michigan Basketball Game',
    'A game-by-game log — score, opponent, site, and what happened.',
    'The complete record',
    '<p>Every Michigan men''s basketball game, logged one at a time. Preseason exhibitions are kept and marked, and are left out of every record and streak.</p>',
    21
  ),
  (
    'basketball-coaches', 'basketball', 'coach',
    'Every Michigan Basketball Coach',
    'The men who have run the program, from the first bench to the current one.',
    'The men in charge',
    '<p>Every head coach in Michigan men''s basketball history — how long they stayed, what they won, and where they left the program.</p>',
    22
  )
on conflict (slug) do update set
  sport      = excluded.sport,
  kind       = excluded.kind,
  title      = excluded.title,
  subtitle   = excluded.subtitle,
  kicker     = excluded.kicker,
  intro_html = excluded.intro_html,
  sort_order = excluded.sort_order;

-- ----------------------------------------------------------------- backfill
-- Belt and braces: the column default covers rows inserted from here on, this
-- covers anything that predates the default being added.
update public.history_pages   set sport = 'football' where sport is null;
update public.history_entries set sport = 'football' where sport is null;
update public.history_games   set sport = 'football' where sport is null;
update public.history_coaches set sport = 'football' where sport is null;

-- Entries belong to a page, so their sport must agree with it. Basketball
-- rows are inserted with sport set, but this keeps the two in step if a row
-- is ever moved between pages by hand.
update public.history_entries e
   set sport = p.sport
  from public.history_pages p
 where p.id = e.page_id and e.sport <> p.sport;
