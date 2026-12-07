/**
 * Michigan men's basketball history.
 *
 * Thin wrappers over the shared history queries with sport fixed to
 * 'basketball' (migration 018), plus the handful of things basketball needs
 * that football does not: two-year season labels, exhibitions that are kept
 * but never counted, and tournament stages instead of bowls.
 *
 * The queries themselves live in lib/history.ts, lib/results.ts and
 * lib/coaches.ts. Duplicating them here would mean two places to remember the
 * "never select fts" rule.
 */
import { createPublicClient } from '@/lib/supabase/public';
import type { HistoryEntry, HistoryGame, HistoryPage } from '@/lib/database.types';
import {
  getAllResultPaths, getGame, getGames, getOpponents, getSeries, tally,
} from '@/lib/results';
import { getAllCoachPaths, getCoach, getCoaches } from '@/lib/coaches';
import { getHistoryPages } from '@/lib/history';

/** The internal history_pages slugs. These never appear in a URL. */
export const BB_PAGES = {
  seasons: 'basketball-seasons',
  results: 'basketball-results',
  coaches: 'basketball-coaches',
} as const;

export const BB_ROOT = '/history/basketball';

/* ------------------------------------------------------------------ labels */

/**
 * "2025-26" from the year a season ended.
 *
 * Seasons are keyed by the later year — the one the banner says — because
 * that is the year people search for and the year a championship belongs to.
 * The turn of a century is the only awkward case: 1999-00, not 1999-0.
 */
export function seasonLabel(endYear: number) {
  const start = String(endYear - 1);
  const end = String(endYear).slice(-2);
  return `${start}–${end}`;
}

/** "Dusty May, 2024-present" style spans, for a coach whose years are seasons. */
export function hoopsTenure(from: number, to: number | null, current: boolean) {
  const a = seasonLabel(from);
  if (current || to === null) return `${a} – present`;
  if (to === from) return a;
  return `${a} to ${seasonLabel(to)}`;
}

/** "W 69-63", with the overtime marker when there was one. */
export function hoopsScore(g: HistoryGame) {
  if (!g.result || g.points_for === null || g.points_against === null) return null;
  const ot = g.overtime ? ` (${g.overtime})` : '';
  return `${g.result} ${g.points_for}–${g.points_against}${ot}`;
}

/** "at No. 7 Michigan State", "UConn (neutral site)". */
export function hoopsMatchup(g: HistoryGame) {
  const rank = g.opponent_rank ? `No. ${g.opponent_rank} ` : '';
  if (g.site === 'away') return `at ${rank}${g.opponent}`;
  if (g.site === 'neutral') return `${rank}${g.opponent} (neutral site)`;
  return `vs. ${rank}${g.opponent}`;
}

/* -------------------------------------------------------------- the season */

/** Every basketball season entry, newest first. */
export async function getHoopsSeasons() {
  const supabase = createPublicClient(300);
  const { data: page } = await supabase
    .from('history_pages').select('*').eq('slug', BB_PAGES.seasons).maybeSingle();
  if (!page) return { page: null, entries: [] as HistoryEntry[] };

  const { data } = await supabase
    .from('history_entries')
    .select(`id, page_id, year, title, record, result, points_for, points_against,
             opponent, venue, coach, postseason, summary_html, is_highlight,
             created_at, updated_at, sport`)
    .eq('page_id', (page as HistoryPage).id)
    .order('year', { ascending: false });

  return { page: page as HistoryPage, entries: (data ?? []) as HistoryEntry[] };
}

/** One season, with its neighbours and its games. */
export async function getHoopsSeason(year: number) {
  const supabase = createPublicClient(120);
  const { data: page } = await supabase
    .from('history_pages').select('*').eq('slug', BB_PAGES.seasons).maybeSingle();
  if (!page) return null;

  const pageId = (page as HistoryPage).id;
  const [{ data: rows }, games, { data: older }, { data: newer }] = await Promise.all([
    supabase
      .from('history_entries')
      .select(`id, page_id, year, title, record, result, points_for, points_against,
               opponent, venue, coach, postseason, summary_html, is_highlight,
               created_at, updated_at, sport`)
      .eq('page_id', pageId).eq('year', year).limit(1),
    getGames(year, 'basketball'),
    supabase.from('history_entries').select('year, title')
      .eq('page_id', pageId).lt('year', year)
      .order('year', { ascending: false }).limit(1),
    supabase.from('history_entries').select('year, title')
      .eq('page_id', pageId).gt('year', year)
      .order('year', { ascending: true }).limit(1),
  ]);

  const entry = (rows ?? [])[0] as HistoryEntry | undefined;
  if (!entry) return null;

  return {
    page: page as HistoryPage,
    entry,
    games,
    older: (older ?? [])[0] as { year: number; title: string | null } | undefined,
    newer: (newer ?? [])[0] as { year: number; title: string | null } | undefined,
  };
}

/* --------------------------------------------------------------- the games */

export const getHoopsGames = (season?: number) => getGames(season, 'basketball');
export const getHoopsGame = (slug: string) => getGame(slug, 'basketball');
export const getHoopsSeries = (opponentSlug: string) => getSeries(opponentSlug, 'basketball');
export const getHoopsOpponents = () => getOpponents('basketball');
export const getHoopsResultPaths = () => getAllResultPaths('basketball');

/* ------------------------------------------------------------- the coaches */

export const getHoopsCoaches = () => getCoaches('basketball');
export const getHoopsCoach = (slug: string) => getCoach(slug, 'basketball');
export const getHoopsCoachPaths = () => getAllCoachPaths('basketball');

/* ----------------------------------------------------------------- the hub */

export const getHoopsPages = () => getHistoryPages('basketball');

/* --------------------------------------------------------------- reckoning */

/**
 * Split a season's games the way a basketball season is actually read:
 * the counted games, and the exhibitions that are kept but never counted.
 */
export function splitExhibitions(games: HistoryGame[]) {
  return {
    counted: games.filter((g) => !g.is_exhibition),
    exhibitions: games.filter((g) => g.is_exhibition),
  };
}

/** Record from a set of games. Exhibitions are already dropped by tally(). */
export function hoopsRecord(games: HistoryGame[]) {
  const t = tally(games);
  return { ...t, label: `${t.wins}–${t.losses}` };
}

/**
 * Home, true road and neutral splits.
 *
 * Basketball keeps these separately in a way football does not: a season can
 * be 11-0 on the true road and still have played twenty neutral-site games,
 * and the neutral number is where the postseason lives.
 */
export function siteSplits(games: HistoryGame[]) {
  const counted = games.filter((g) => !g.is_exhibition);
  const of = (site: HistoryGame['site']) => hoopsRecord(counted.filter((g) => g.site === site));
  return { home: of('home'), away: of('away'), neutral: of('neutral') };
}

/** Group a game log by the stage it was played at, in schedule order. */
export function byStage(games: HistoryGame[]) {
  const map = new Map<string, HistoryGame[]>();
  for (const g of games) {
    const key = g.is_exhibition ? 'Preseason exhibition' : g.stage || 'Other';
    const list = map.get(key) ?? [];
    list.push(g);
    map.set(key, list);
  }
  return Array.from(map.entries());
}

/** Group seasons by decade, for jump navigation on the index. */
export function seasonsByDecade(entries: HistoryEntry[]) {
  const map = new Map<number, HistoryEntry[]>();
  for (const e of entries) {
    const decade = Math.floor(e.year / 10) * 10;
    const list = map.get(decade) ?? [];
    list.push(e);
    map.set(decade, list);
  }
  return Array.from(map.entries()).sort((a, b) => b[0] - a[0]);
}
