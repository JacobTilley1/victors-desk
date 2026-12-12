import { createPublicClient } from '@/lib/supabase/public';
import { SCORE_GAMES, type ScoreGame, type ScoreMode } from '@/lib/games/scores-shared';

/**
 * Reading the global board.
 *
 * Goes through the cookie-free public client and the security-definer
 * functions from migration 024, never the table: game_scores has no public
 * select policy, and reading it directly from a page would both fail and
 * make that page dynamic. See lib/static-params.ts for what that costs.
 */

export type BoardRow = {
  rank: number;
  name: string;
  avatar: string | null;
  score: number;
  detail: Record<string, number | string> | null;
  achievedAt: string;
};

export type Board = {
  game: ScoreGame;
  mode: ScoreMode;
  rows: BoardRow[];
};

type Raw = {
  game: string;
  mode: string;
  rank: number;
  display_name: string;
  avatar_url: string | null;
  score: number;
  detail: Record<string, number | string> | null;
  achieved_at: string;
};

/**
 * Every board, in catalogue order.
 *
 * One RPC for the lot rather than one per mode: seven games with three modes
 * each is twenty-one round trips to draw a single page.
 *
 * Modes with no scores yet are still returned, with an empty `rows`. An
 * arcade where most boards are empty on day one is the honest picture, and a
 * mode that silently disappears until someone plays it is harder to
 * understand than one that says nobody has.
 */
export async function getLeaderboards(limit = 10): Promise<Board[]> {
  const byKey = new Map<string, BoardRow[]>();

  try {
    const supabase = createPublicClient(60);
    const { data, error } = await supabase.rpc('game_leaderboards', { p_limit: limit });

    if (!error) {
      for (const r of (data ?? []) as Raw[]) {
        const key = `${r.game}:${r.mode}`;
        const list = byKey.get(key) ?? [];
        list.push({
          rank: Number(r.rank),
          name: r.display_name,
          avatar: r.avatar_url,
          score: Number(r.score),
          detail: r.detail,
          achievedAt: r.achieved_at,
        });
        byKey.set(key, list);
      }
    }
  } catch {
    /* An empty board is a worse page, not a broken one. */
  }

  return SCORE_GAMES.flatMap((game) =>
    game.modes.map((mode) => ({
      game,
      mode,
      rows: byKey.get(`${game.slug}:${mode.id}`) ?? [],
    })),
  );
}

export async function getScoreTotals() {
  try {
    const supabase = createPublicClient(60);
    const { data } = await supabase.rpc('game_score_totals');
    const row = Array.isArray(data) ? data[0] : data;
    return {
      players: Number(row?.players ?? 0),
      runs: Number(row?.runs ?? 0),
      games: Number(row?.games ?? 0),
    };
  } catch {
    return { players: 0, runs: 0, games: 0 };
  }
}

/** "12 in a row", "412 ft longest" — the game's own flavour, if it sent any. */
export function detailLine(detail: BoardRow['detail']): string | null {
  if (!detail) return null;
  const parts: string[] = [];
  for (const [k, v] of Object.entries(detail)) {
    if (parts.length >= 2) break;
    const n = typeof v === 'number' ? v.toLocaleString('en-US') : v;
    parts.push(`${n} ${k}`);
  }
  return parts.length ? parts.join(' · ') : null;
}
