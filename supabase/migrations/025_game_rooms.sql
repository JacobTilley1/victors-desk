-- ============================================================
--  Private tables for the Fourth Street games
--  Run in the Supabase SQL Editor. Safe to run more than once.
-- ============================================================
--
--  The four Fourth Street games (Euchre, Rummy, Dice, Board Club) let people
--  play each other across devices. One player creates a room, gets a six
--  character code, and reads it out; everyone else types it in.
--
--  The server has to hold the game, not the browsers. In a card game the
--  thing that makes it a game is that you cannot see my hand, and the only
--  way to promise that is for the deal to live somewhere neither player
--  controls. So this table stores the whole engine state and the API hands
--  each player a view of it cut down to what that seat is allowed to know.
--
--  Which is also why this table has row level security on and NOT ONE policy.
--  That is deliberate, not an oversight. The anon key ships inside every
--  page on the site, so anything the anon role can read, a stranger can read,
--  and `state` holds all four hands. With no policy the anon and authenticated
--  roles can do nothing here at all. Only the service role — which lives in
--  SUPABASE_SERVICE_ROLE_KEY on the server and never reaches a browser —
--  reaches these rows, and it does so only through app/api/rooms, which
--  checks a seat token before it returns anything.
--
--  Rooms are furniture, not records. Nobody wants their Tuesday euchre hand
--  kept forever, and a table of dead rooms is just a bill. Every room carries
--  an expiry and prune_game_rooms() clears out the ones that have passed it.

create table if not exists public.game_rooms (
  code        text primary key,
  game        text not null check (game in ('euchre', 'rummy', 'dice', 'board')),
  -- Board Club is chess or checkers; the others leave this null.
  kind        text,
  options     jsonb not null default '{}'::jsonb,
  -- One entry per chair: { token, name, bot, lastSeen }. The token is the
  -- only thing proving a caller owns a seat, so it is generated server-side
  -- and never derived from anything the player supplies.
  seats       jsonb not null default '[]'::jsonb,
  -- The engine's own game object, verbatim. Null until the host deals.
  state       jsonb,
  -- Bumped on every change. Clients poll and redraw only when this moves,
  -- which is what keeps a poll that finds nothing new cheap.
  rev         integer not null default 0,
  host_token  text not null,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  expires_at  timestamptz not null default (now() + interval '6 hours')
);

-- Pruning scans on expiry, so index it.
create index if not exists game_rooms_expiry_idx
  on public.game_rooms (expires_at);

alter table public.game_rooms enable row level security;

-- No policies on purpose. See the note above before adding one.
drop policy if exists "rooms are readable"  on public.game_rooms;
drop policy if exists "rooms are writable"  on public.game_rooms;

-- ------------------------------------------------------------
--  Cleanup
-- ------------------------------------------------------------
--  Call it from a scheduled job if you have pg_cron, or let the API call it
--  occasionally — app/api/rooms/core.ts prunes on roughly one create in
--  twenty, which at this traffic is plenty and costs nothing extra.
create or replace function public.prune_game_rooms()
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  removed integer;
begin
  delete from public.game_rooms where expires_at < now();
  get diagnostics removed = row_count;
  return removed;
end;
$$;

revoke all on function public.prune_game_rooms() from public, anon, authenticated;
