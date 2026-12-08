import type { GameAttendance } from '@/lib/database.types';

/**
 * The parts of Games I've Attended with no database in them.
 *
 * Lives apart from lib/attendance.ts for the same reason
 * lib/history-shared.ts exists: that file imports the server-side Supabase
 * client, which imports next/headers, and a 'use client' component that
 * imports any of it fails the production build — even when the thing it
 * actually wanted was a pure function. `tsc` does not catch this, because
 * it is a bundling rule rather than a type error.
 *
 * Anything here must stay free of imports that reach a server client.
 */

/**
 * The handful of columns the collection page renders for each game.
 *
 * Emphatically not the whole row: the football log is ~240 games with a few
 * thousand words of write-up each, and pulling that across the wire to draw
 * a list of scores is how this project ran up a Supabase egress bill once
 * already.
 */
export type GameLine = {
  slug: string;
  season: number;
  opponent: string;
  site: 'home' | 'away' | 'neutral';
  result: 'W' | 'L' | 'T' | null;
  points_for: number | null;
  points_against: number | null;
  overtime: string | null;
  venue: string | null;
  game_date: string | null;
  headline: string | null;
  stage: string | null;
  postseason: string | null;
};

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
