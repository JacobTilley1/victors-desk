-- ============================================================
--  History — the people directories
--  Run in the Supabase SQL Editor. Safe to run more than once.
--
--  All-Americans and starting quarterbacks are neither seasons nor games
--  nor coaches: they are people, each with a span of years, a handful of
--  figures particular to their directory, and a write-up. None of the
--  existing tables fits — history_entries is keyed by a single year and
--  history_coaches is a span with a win-loss record.
--
--  One table rather than one per directory. A third list later — basketball
--  All-Americans, team captains, retired numbers — is a new `kind`, not a
--  new table, a new route and a new editor.
--
--  The figures each directory shows differ (first-team seasons and consensus
--  years for an All-American; listed starts and inferred starts for a
--  quarterback), so they live in `facts` as an ordered JSON array rather
--  than as a dozen columns that are null for half the rows.
-- ============================================================

create table if not exists public.history_people (
  id          uuid primary key default gen_random_uuid(),

  sport       text not null default 'football'
              check (sport in ('football', 'basketball')),
  kind        text not null
              check (kind in ('all-american', 'quarterback')),
  slug        text not null,
  name        text not null,

  position    text,                    -- "C", "HB", "WR"
  /* the italic line under the heading: "Center | 1898 | Consensus" */
  dek         text,
  /* the era the directory groups them under */
  era         text,

  first_year  int,
  last_year   int,

  /*
   * The one number the directory ranks by: first-team seasons for an
   * All-American, documented starts for a quarterback. Stored so the list
   * can sort on it without parsing `facts`.
   */
  metric      int not null default 0,
  metric_label text,

  /*
   * The "at a glance" rows, in the order the archive prints them:
   *   [{"label": "Consensus years", "value": "1925, 1926, 1927"}, ...]
   * An array rather than an object, because the order is editorial.
   */
  facts       jsonb not null default '[]'::jsonb,

  summary_html text not null default '',

  is_highlight boolean not null default false,
  sort_order   int not null default 0,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),

  -- A slug is unique within its directory, not across the site: a man can
  -- be both an All-American and a starting quarterback, and several are.
  unique (sport, kind, slug)
);

create index if not exists history_people_kind_idx
  on public.history_people (sport, kind, sort_order, name);
create index if not exists history_people_era_idx
  on public.history_people (sport, kind, era);
create index if not exists history_people_metric_idx
  on public.history_people (sport, kind, metric desc);

-- Searchable alongside everything else (migration 019 widened the others).
alter table public.history_people
  add column if not exists fts tsvector
  generated always as (
    to_tsvector('english',
      coalesce(name, '') || ' ' ||
      coalesce(position, '') || ' ' ||
      coalesce(dek, '') || ' ' ||
      coalesce(era, '') || ' ' ||
      coalesce(first_year::text, '') || ' ' ||
      coalesce(last_year::text, '') || ' ' ||
      coalesce(regexp_replace(summary_html, '<[^>]*>', ' ', 'g'), '')
    )
  ) stored;

create index if not exists history_people_fts_idx
  on public.history_people using gin (fts);

alter table public.history_people enable row level security;

drop policy if exists "people are public" on public.history_people;
create policy "people are public" on public.history_people
  for select using (true);

drop policy if exists "admins manage people" on public.history_people;
create policy "admins manage people" on public.history_people
  for all using (public.is_admin()) with check (public.is_admin());

drop trigger if exists on_history_person_update on public.history_people;
create trigger on_history_person_update before update on public.history_people
  for each row execute function public.touch_history();

-- ------------------------------------------------- the season registers
--
-- The quarterback archive carries a complete year-by-year register — who
-- started in 1974, and how many — which answers a different question from
-- the player list and belongs on the directory page rather than inside one
-- player's write-up.
create table if not exists public.history_person_seasons (
  id          uuid primary key default gen_random_uuid(),
  sport       text not null default 'football',
  kind        text not null,
  season      int not null,
  team_record text,
  /* "[Cade McNamara](...) (14)" flattened to its rendered HTML, with the
     player links already resolved to site URLs */
  starters_html text not null default '',
  note        text,
  created_at  timestamptz not null default now(),

  unique (sport, kind, season)
);

create index if not exists history_person_seasons_idx
  on public.history_person_seasons (sport, kind, season desc);

alter table public.history_person_seasons enable row level security;

drop policy if exists "person seasons are public" on public.history_person_seasons;
create policy "person seasons are public" on public.history_person_seasons
  for select using (true);

drop policy if exists "admins manage person seasons" on public.history_person_seasons;
create policy "admins manage person seasons" on public.history_person_seasons
  for all using (public.is_admin()) with check (public.is_admin());

-- ------------------------------------------------------- the landing pages
insert into public.history_pages (slug, sport, kind, title, subtitle, kicker, intro_html, sort_order)
values
  (
    'all-americans', 'football', 'season',
    'Every Michigan Football All-American',
    'Every Wolverine named to a national first team, from 1898 to now.',
    'The national honours',
    '<p>Michigan''s All-America gallery, player by player: the years, the selectors, the teams they played on, and what the recognition meant at the time. First team is not the same as consensus, and consensus is not the same as unanimous — each page says which.</p>',
    6
  ),
  (
    'quarterbacks', 'football', 'season',
    'Every Michigan Starting Quarterback',
    'Every man to start a game at quarterback for Michigan, from 1880 onward.',
    'Under centre',
    '<p>A register of every documented Michigan starting quarterback, with the seasons they started, how many starts the records attribute to them, and the evidence behind each figure. Where the historical record is incomplete, the page says so rather than guessing.</p>',
    7
  )
on conflict (slug) do update set
  sport      = excluded.sport,
  kind       = excluded.kind,
  title      = excluded.title,
  subtitle   = excluded.subtitle,
  kicker     = excluded.kicker,
  intro_html = excluded.intro_html,
  sort_order = excluded.sort_order;
