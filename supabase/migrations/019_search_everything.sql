-- ============================================================
--  Search — widen the vectors to the write-ups
--  Run in the Supabase SQL Editor. Safe to run more than once.
--
--  history_entries has always indexed its body text (migration 006 strips the
--  tags and feeds the result to to_tsvector). The three tables added later
--  index only their headline fields, so a search for a phrase that appears in
--  a game account, a coach's page or a player's profile finds nothing — which
--  is most of the words on the site now.
--
--  A generated column cannot be redefined in place, so each one is dropped
--  and recreated. That rebuilds the GIN index behind it; at a few thousand
--  rows it takes a moment and is worth it.
-- ============================================================

-- ------------------------------------------------------------------ games
drop index if exists history_games_fts_idx;
alter table public.history_games drop column if exists fts;
alter table public.history_games
  add column fts tsvector
  generated always as (
    to_tsvector('english',
      coalesce(opponent, '') || ' ' ||
      coalesce(headline, '') || ' ' ||
      coalesce(venue, '') || ' ' ||
      coalesce(postseason, '') || ' ' ||
      coalesce(stage, '') || ' ' ||
      coalesce(coach, '') || ' ' ||
      coalesce(season::text, '') || ' ' ||
      -- The account of the game itself. Tags are stripped first, or every
      -- row would match "div", "strong" and "href".
      coalesce(regexp_replace(summary_html, '<[^>]*>', ' ', 'g'), '')
    )
  ) stored;
create index if not exists history_games_fts_idx on public.history_games using gin (fts);

-- ---------------------------------------------------------------- coaches
drop index if exists history_coaches_fts_idx;
alter table public.history_coaches drop column if exists fts;
alter table public.history_coaches
  add column fts tsvector
  generated always as (
    to_tsvector('english',
      coalesce(name, '') || ' ' ||
      coalesce(nickname, '') || ' ' ||
      coalesce(era_title, '') || ' ' ||
      coalesce(accolades, '') || ' ' ||
      coalesce(bowl_record, '') || ' ' ||
      coalesce(tenure_from::text, '') || ' ' ||
      coalesce(tenure_to::text, '') || ' ' ||
      coalesce(regexp_replace(summary_html, '<[^>]*>', ' ', 'g'), '')
    )
  ) stored;
create index if not exists history_coaches_fts_idx on public.history_coaches using gin (fts);

-- ------------------------------------------------------------ pro players
drop index if exists pro_players_fts_idx;
alter table public.pro_players drop column if exists fts;
alter table public.pro_players
  add column fts tsvector
  generated always as (
    to_tsvector('english',
      coalesce(name, '') || ' ' ||
      coalesce(pro_team, '') || ' ' ||
      coalesce(position, '') || ' ' ||
      coalesce(accolades, '') || ' ' ||
      coalesce(michigan_note, '') || ' ' ||
      coalesce(michigan_years, '') || ' ' ||
      coalesce(drafted_by, '') || ' ' ||
      coalesce(draft_year::text, '') || ' ' ||
      coalesce(regexp_replace(bio_html, '<[^>]*>', ' ', 'g'), '')
    )
  ) stored;
create index if not exists pro_players_fts_idx on public.pro_players using gin (fts);
