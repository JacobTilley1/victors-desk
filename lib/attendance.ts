import { createClient } from '@/lib/supabase/server';
import { createPublicClient } from '@/lib/supabase/public';
import type { GameAttendance, HistorySport } from '@/lib/database.types';
import type { GameLine } from '@/lib/attendance-shared';

/*
 * The pure helpers live in lib/attendance-shared.ts and are re-exported here
 * so server code has one import. A 'use client' component must import them
 * from the shared module directly — importing this file would drag the
 * server Supabase client, and next/headers with it, into the browser bundle
 * and fail the build.
 */
export { seatLine, attendanceSummary, type GameLine } from '@/lib/attendance-shared';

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
