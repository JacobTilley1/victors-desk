-- ============================================================
-- 023 — defensive backs and offensive linemen join the people
--       directories.
--
-- Two more kinds on history_people, the fourth and fifth. As with 022,
-- nothing about the table changes except the check constraint and two
-- landing pages: 021 was built so that a new directory is a row, not a
-- migration of its own.
--
-- `metric` carries career interceptions for a defensive back and
-- documented offensive-line starts for a lineman, which is why
-- metric_label is per row.
--
-- Note on men who are already in the archive. 26 of the 140 defensive
-- backs and 52 of the 100 linemen already have a page as an
-- All-American, a quarterback or a running back — Tom Harmon is all
-- three. Those rows deliberately reuse the EXISTING slug and the
-- existing spelling of the name, so the "also in this archive" rail on
-- each page finds its counterparts, and lib/crosslink.ts keeps the older
-- page as the one a name links to.
--
-- Safe to run more than once.
-- ============================================================

begin;

-- ------------------------------------------------- widen the kind check
alter table public.history_people
  drop constraint if exists history_people_kind_check;

alter table public.history_people
  add constraint history_people_kind_check
  check (kind in (
    'all-american', 'quarterback', 'running-back',
    'defensive-back', 'offensive-lineman'
  ));

-- ------------------------------------------------------ the landing pages
insert into public.history_pages (slug, sport, kind, title, subtitle, kicker, intro_html, sort_order)
values
  (
    'defensive-backs', 'football', 'season',
    'Every Michigan Defensive Back',
    'A hundred and forty Wolverines in the secondary, from the two-way era to now.',
    'The last line',
    '<p>Michigan''s defensive backs, player by player: interceptions, tackles and pass breakups where the record preserves them, the men they played alongside, and what each was asked to do in a defence that changed shape many times over. A dash means a figure has not been established in the reviewed records — never an assumed zero.</p>',
    9
  ),
  (
    'offensive-linemen', 'football', 'season',
    'Every Michigan Offensive Lineman',
    'A hundred linemen, from William Cunningham in 1896 to the present front.',
    'In the trenches',
    '<p>The men who blocked, by name: documented starting assignments season by season, the positions they filled, their honours, and the teams they opened holes for. Individual line statistics barely exist before the modern era, so this archive counts documented starts rather than inventing production — and says plainly where a count is a recorded minimum rather than a certified total.</p>',
    10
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
