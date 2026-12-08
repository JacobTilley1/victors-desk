import { createPublicClient } from '@/lib/supabase/public';
import type { HistoryGame } from '@/lib/database.types';

/*
 * These queries serve both football and basketball (migration 018 added a
 * `sport` column to history_games). Sport defaults to 'football' so every
 * existing call site keeps the behaviour it had; lib/basketball.ts passes
 * 'basketball'. Without the filter a basketball game would surface on
 * /history/results and in the football sitemap.
 */
export type Sport = 'football' | 'basketball';

/*
 * Explicit columns — history_games has an `fts` tsvector (migration 015) that
 * `select('*')` would ship on every request. This table is designed to grow to
 * every game in program history, so a series page or a season list would carry
 * hundreds of unused search vectors. Never add `*` back here.
 */
const GAME_SELECT = `
  id, slug, season, game_date, game_no, opponent, opponent_slug, opponent_rank,
  michigan_rank, site, venue, attendance, result, points_for, points_against,
  coach, postseason, headline, summary_html, is_highlight, created_at, updated_at,
  sport, is_exhibition, stage, overtime
`;

/** Every game, newest first. */
export async function getGames(season?: number, sport: Sport = 'football'): Promise<HistoryGame[]> {
  const supabase = createPublicClient(300);
  let q = supabase.from('history_games').select(GAME_SELECT).eq('sport', sport);
  if (season) q = q.eq('season', season);
  const { data } = await q
    .order('season', { ascending: false })
    .order('game_no', { ascending: true });
  return (data ?? []) as HistoryGame[];
}

export async function getGame(slug: string, sport: Sport = 'football') {
  const supabase = createPublicClient(120);
  const { data } = await supabase
    .from('history_games').select(GAME_SELECT)
    .eq('sport', sport).eq('slug', slug).maybeSingle();
  if (!data) return null;

  const game = data as HistoryGame;

  // Previous and next game in the same season, so a reader can walk a season
  // straight through. Also gives crawlers a path between every game page.
  const [{ data: prev }, { data: next }] = await Promise.all([
    supabase
      .from('history_games')
      .select('slug, opponent, season, game_no')
      .eq('sport', sport)
      .eq('season', game.season)
      .lt('game_no', game.game_no ?? 0)
      .order('game_no', { ascending: false })
      .limit(1),
    supabase
      .from('history_games')
      .select('slug, opponent, season, game_no')
      .eq('sport', sport)
      .eq('season', game.season)
      .gt('game_no', game.game_no ?? 0)
      .order('game_no', { ascending: true })
      .limit(1),
  ]);

  type Neighbour = { slug: string; opponent: string; season: number; game_no: number | null };

  return {
    game,
    previous: (prev ?? [])[0] as Neighbour | undefined,
    next: (next ?? [])[0] as Neighbour | undefined,
  };
}

/**
 * Every meeting with one opponent, for the series pages.
 *
 * This is the whole reason opponent_slug exists. Log games as they happen and
 * "every Michigan game against Notre Dame" builds itself — no separate data
 * entry, and the page gets richer every season.
 */
export async function getSeries(opponentSlug: string, sport: Sport = 'football') {
  const supabase = createPublicClient(300);
  const { data } = await supabase
    .from('history_games')
    .select(GAME_SELECT)
    .eq('sport', sport)
    .eq('opponent_slug', opponentSlug)
    .order('season', { ascending: false });

  const games = (data ?? []) as HistoryGame[];
  if (!games.length) return null;

  return { opponent: games[0].opponent, games, record: tally(games) };
}

/**
 * season -> game slug for one opponent.
 *
 * Deliberately two columns and nothing else: this is called to decide where
 * a link should point, not to render anything, and the full rows carry a
 * write-up each.
 */
export async function gameSlugsBySeason(opponentSlug: string, sport: Sport = 'football') {
  const supabase = createPublicClient(300);
  const { data } = await supabase
    .from('history_games')
    .select('season, slug')
    .eq('sport', sport)
    .eq('opponent_slug', opponentSlug)
    .limit(300);

  const map = new Map<number, string>();
  for (const r of (data ?? []) as { season: number; slug: string }[]) map.set(r.season, r.slug);
  return map;
}

/** Distinct opponents, for the series index. */
export async function getOpponents(sport: Sport = 'football') {
  const supabase = createPublicClient(600);
  const { data } = await supabase
    .from('history_games')
    .select('opponent, opponent_slug')
    .eq('sport', sport)
    .limit(3000);

  const map = new Map<string, { opponent: string; slug: string; count: number }>();
  ((data ?? []) as { opponent: string; opponent_slug: string }[]).forEach((r) => {
    const hit = map.get(r.opponent_slug);
    if (hit) hit.count += 1;
    else map.set(r.opponent_slug, { opponent: r.opponent, slug: r.opponent_slug, count: 1 });
  });

  return Array.from(map.values()).sort((a, b) => a.opponent.localeCompare(b.opponent));
}

/** Every game and series URL, for the sitemap. */
export async function getAllResultPaths(sport: Sport = 'football') {
  const supabase = createPublicClient(900);
  const { data } = await supabase
    .from('history_games').select('slug, opponent_slug, updated_at')
    .eq('sport', sport).limit(3000);

  const rows = (data ?? []) as { slug: string; opponent_slug: string; updated_at: string }[];
  return {
    games: rows.map((r) => ({ slug: r.slug, updated_at: r.updated_at })),
    opponents: Array.from(new Set(rows.map((r) => r.opponent_slug))),
  };
}

/**
 * Win-loss-tie from a set of games.
 *
 * Exhibitions are dropped first. A basketball preseason game is played,
 * written up and kept, but counting it would make a 37-3 season read 38-4.
 */
export function tally(games: HistoryGame[]) {
  return games.filter((g) => !g.is_exhibition).reduce(
    (acc, g) => {
      if (g.result === 'W') acc.wins += 1;
      else if (g.result === 'L') acc.losses += 1;
      else if (g.result === 'T') acc.ties += 1;
      return acc;
    },
    { wins: 0, losses: 0, ties: 0 }
  );
}

export function recordString(t: { wins: number; losses: number; ties: number }) {
  return t.ties > 0 ? `${t.wins}-${t.losses}-${t.ties}` : `${t.wins}-${t.losses}`;
}

/** Group games by season, newest season first. */
export function bySeason(games: HistoryGame[]) {
  const map = new Map<number, HistoryGame[]>();
  games.forEach((g) => {
    const list = map.get(g.season) ?? [];
    list.push(g);
    map.set(g.season, list);
  });
  return Array.from(map.entries()).sort((a, b) => b[0] - a[0]);
}

/** "W 38-10" or "L 13-24", or null when the score hasn't been entered. */
export function scoreLine(g: HistoryGame) {
  if (!g.result || g.points_for === null || g.points_against === null) return null;
  return `${g.result} ${g.points_for}-${g.points_against}`;
}

/** "at Ohio State", "vs. Indiana", "Notre Dame (neutral)". */
export function matchupLine(g: HistoryGame) {
  const rank = g.opponent_rank ? `No. ${g.opponent_rank} ` : '';
  if (g.site === 'away') return `at ${rank}${g.opponent}`;
  if (g.site === 'neutral') return `${rank}${g.opponent} (neutral site)`;
  return `vs. ${rank}${g.opponent}`;
}

/** Turn an opponent name into a stable slug. */
export function opponentSlug(name: string) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}
