-- ============================================================
-- 022 — running backs join the people directories.
--
-- Migration 021 built history_people around two kinds. This adds a
-- third. Nothing about the table changes except the check constraint
-- and a new landing page: the whole point of 021's shape was that a new
-- directory is a row, not a table.
--
-- The `metric` column carries career rushing yards here, where it
-- carries first-team seasons for an All-American and documented starts
-- for a quarterback. metric_label is per row for exactly that reason.
--
-- Safe to run more than once.
-- ============================================================

begin;

-- ------------------------------------------------- widen the kind check
alter table public.history_people
  drop constraint if exists history_people_kind_check;

alter table public.history_people
  add constraint history_people_kind_check
  check (kind in ('all-american', 'quarterback', 'running-back'));

/*
 * history_person_seasons has no check constraint on kind (see 021), so it
 * needs nothing here. The running-back archive carries each man's season
 * splits inside his own profile rather than as a program-wide register,
 * so no rows are added to it for this directory.
 */

-- ------------------------------------------------------- the landing page
insert into public.history_pages (slug, sport, kind, title, subtitle, kicker, intro_html, sort_order)
values
  (
    'running-backs', 'football', 'season',
    'Every Michigan Running Back',
    'Every documented Michigan ball carrier, from Willie Heston to Bryce Underwood''s backfield.',
    'Out of the backfield',
    '<p>Michigan''s runners, player by player: career rushing and receiving figures, season splits where the record preserves them, recruiting background, and the men who shared the backfield with them. Where a number has not been established the page says so — "not established" is not the same as zero, and this archive does not fill gaps by guessing.</p>',
    8
  )
on conflict (slug) do update set
  sport      = excluded.sport,
  kind       = excluded.kind,
  title      = excluded.title,
  subtitle   = excluded.subtitle,
  kicker     = excluded.kicker,
  intro_html = excluded.intro_html,
  sort_order = excluded.sort_order;

commit;
