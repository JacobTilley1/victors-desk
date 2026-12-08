import { createClient } from '@/lib/supabase/server';
import { createPublicClient } from '@/lib/supabase/public';
import type { GameAttendance, HistorySport } from '@/lib/database.types';

/**
 * Games I've Attended.
 *
 * A fan's own entries are read through the signed-in client, so row-level
 * security does the access control rather than a `where user_id = ...` that
 * someone could forget to write. The public tallies go through the
 * security-definer functions in migration 020, because the same policies
 * make it impossible to count rows you are not allowed to see.
 */

const ATTENDANCE_SELECT = `
  id, user_id, sport, game_slug, section, row_label, seat,
  companions, rating, notes, created_at, updated_at
`;

/** The signed-in fan's entry for one game, or null. */
export async function getMyAttendance(sport: HistorySport, gameSlug: string) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data } = await supabase
    .from('game_attendance')
    .select(ATTENDANCE_SELECT)
    .eq('sport', sport)
    .eq('game_slug', gameSlug)
    .maybeSingle();

  return (data as GameAttendance) ?? null;
}

/** Everything the signed-in fan has logged, newest game first. */
export async function getMyAttendanceAll(): Promise<GameAttendance[]> {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return [];

  const { data } = await supabase
    .from('game_attendance')
    .select(ATTENDANCE_SELECT)
    .order('created_at', { ascending: false })
    .limit(1000);

  return (data ?? []) as GameAttendance[];
}

/**
 * How many fans have logged each of these games.
 *
 * One round trip for a page full of games. Returns an empty map rather than
 * throwing if the function is missing, so a game page still renders on a
 * database where migration 020 has not been run yet.
 */
export async function attendanceCounts(sport: HistorySport, slugs: string[]) {
  const map = new Map<string, number>();
  if (slugs.length === 0) return map;

  const supabase = createPublicClient(30);
  const { data, error } = await supabase.rpc('attendance_counts', {
    p_sport: sport,
    p_slugs: slugs,
  });
  if (error) return map;

  for (const r of (data ?? []) as { game_slug: string; fans: number }[]) {
    map.set(r.game_slug, Number(r.fans));
  }
  return map;
}

export async function attendanceCount(sport: HistorySport, slug: string) {
  return (await attendanceCounts(sport, [slug])).get(slug) ?? 0;
}

/** Site-wide totals, for the box on the history hubs. */
export async function attendanceTotals() {
  const supabase = createPublicClient(120);
  const { data, error } = await supabase.rpc('attendance_totals');
  if (error) return { entries: 0, fans: 0 };

  const rows = (data ?? []) as { sport: string; entries: number; fans: number }[];
  return {
    entries: rows.reduce((a, r) => a + Number(r.entries), 0),
    /* Distinct fans per sport, so someone who logged both is counted twice
       here. Close enough for a "join them" line, and cheaper than a second
       query to find out. */
    fans: rows.reduce((a, r) => a + Number(r.fans), 0),
  };
}

/**
 * The handful of columns the collection page renders for each game.
 *
 * Emphatically NOT getGames(): that selects summary_html, and the football
 * log is ~240 games with a few thousand words each. Pulling the whole
 * archive across the wire to draw a list of scores is how this project ran
 * up a Supabase egress bill once already.
 */
export type GameLine = {
  slug: string; season: number; opponent: string;
  site: 'home' | 'away' | 'neutral';
  result: 'W' | 'L' | 'T' | null;
  points_for: number | null; points_against: number | null;
  overtime: string | null; venue: string | null;
  game_date: string | null; headline: string | null;
  stage: string | null; postseason: string | null;
};

export async function gameLines(sport: HistorySport, slugs: string[]) {
  const map = new Map<string, GameLine>();
  if (slugs.length === 0) return map;

  const supabase = createPublicClient(300);
  const { data } = await supabase
    .from('history_games')
    .select(`slug, season, opponent, site, result, points_for, points_against,
             overtime, venue, game_date, headline, stage, postseason`)
    .eq('sport', sport)
    .in('slug', slugs)
    .limit(1000);

  for (const g of (data ?? []) as GameLine[]) map.set(g.slug, g);
  return map;
}

/* ------------------------------------------------------------- reckoning */

/** "Section 22, Row 40, Seat 7" from whichever parts were filled in. */
export function seatLine(a: Pick<GameAttendance, 'section' | 'row_label' | 'seat'>) {
  const bits = [
    a.section && `Section ${a.section}`,
    a.row_label && `Row ${a.row_label}`,
    a.seat && `Seat ${a.seat}`,
  ].filter(Boolean);
  return bits.length ? bits.join(', ') : null;
}

/**
 * What a fan's collection adds up to.
 *
 * The record is the part people actually want — "you are 14-3 in person" —
 * so it is computed from the games themselves rather than stored.
 */
export function attendanceSummary(entries: GameAttendance[], games: Map<string, GameLine>) {
  let wins = 0, losses = 0, ties = 0;
  const venues = new Set<string>();
  const seasons = new Set<number>();
  let rated = 0, ratingTotal = 0;

  for (const e of entries) {
    const g = games.get(e.game_slug);
    if (!g) continue;
    if (g.result === 'W') wins += 1;
    else if (g.result === 'L') losses += 1;
    else if (g.result === 'T') ties += 1;
    if (g.venue) venues.add(g.venue);
    seasons.add(g.season);
    if (e.rating) { rated += 1; ratingTotal += e.rating; }
  }

  const counted = wins + losses + ties;
  return {
    games: entries.length,
    record: ties > 0 ? `${wins}-${losses}-${ties}` : `${wins}-${losses}`,
    wins,
    losses,
    venues: venues.size,
    seasons: seasons.size,
    /* A win rate is only honest over the games we could match to the log. */
    winPct: counted ? Math.round((wins / counted) * 100) : null,
    averageRating: rated ? (ratingTotal / rated).toFixed(1) : null,
  };
}
