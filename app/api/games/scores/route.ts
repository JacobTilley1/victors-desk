import { createClient } from '@/lib/supabase/server';
import { getProfile } from '@/lib/auth';
import { findScoreMode, cleanDetail } from '@/lib/games/scores-shared';
import { NextResponse, type NextRequest } from 'next/server';

/**
 * Score submission for the global leaderboard.
 *
 * The games are plain HTML in /public and call this with an ordinary fetch.
 * Same origin, so the Supabase session cookie rides along and the score is
 * attached to whoever is signed in — the browser never says who it is, which
 * is the one thing that keeps a submission from being wholly arbitrary.
 *
 * What this cannot do: prove the run happened. The score is a number from a
 * page the player controls. What it does instead is make a forgery cost
 * something — it needs an account, it lands under a real display name, the
 * ceilings in scores-shared.ts throw out the absurd ones, and an admin can
 * hide what survives. Anyone describing this as tamper-proof would be wrong.
 *
 * 401 is the normal answer for a signed-out player and not an error: the
 * bridge quietly stops and the game carries on with local scores.
 */

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  const profile = await getProfile();
  if (!profile) return NextResponse.json({ error: 'auth' }, { status: 401 });
  if (profile.is_banned) return NextResponse.json({ error: 'banned' }, { status: 403 });

  const body = await request.json().catch(() => null);
  if (!body) return NextResponse.json({ error: 'bad-request' }, { status: 400 });

  const game = String(body.game ?? '').slice(0, 60);
  const mode = String(body.mode ?? '').slice(0, 30);

  const pair = findScoreMode(game, mode);
  if (!pair) return NextResponse.json({ error: 'unknown-mode' }, { status: 400 });

  /*
   * Integer, finite, non-negative, under the ceiling. `Number.isFinite`
   * before the comparison matters: NaN fails every `>` test silently, so
   * without it a NaN would sail past the cap check and land in the table.
   */
  const raw = body.score;
  if (typeof raw !== 'number' || !Number.isFinite(raw)) {
    return NextResponse.json({ error: 'bad-score' }, { status: 400 });
  }
  const score = Math.trunc(raw);
  if (score < 0) return NextResponse.json({ error: 'bad-score' }, { status: 400 });
  if (score > pair.mode.cap) {
    return NextResponse.json({ error: 'implausible', cap: pair.mode.cap }, { status: 422 });
  }

  const supabase = createClient();

  /*
   * One row per player per game per mode, holding their best. Read first so
   * that an older, worse run — a stale tab finishing after a good one, say —
   * cannot overwrite a better score. Postgres has no "update only if greater"
   * in an upsert without a trigger, and a trigger is more machinery than this
   * needs.
   */
  const { data: existing } = await supabase
    .from('game_scores')
    .select('score')
    .eq('user_id', profile.id)
    .eq('game', game)
    .eq('mode', mode)
    .maybeSingle();

  const previous = typeof existing?.score === 'number' ? existing.score : null;
  if (previous !== null && previous >= score) {
    return NextResponse.json({ ok: true, improved: false, best: previous });
  }

  const { error } = await supabase.from('game_scores').upsert(
    {
      user_id: profile.id,
      game,
      mode,
      score,
      detail: cleanDetail(body.detail),
      achieved_at: new Date().toISOString(),
    },
    { onConflict: 'user_id,game,mode' },
  );

  if (error) return NextResponse.json({ error: 'write-failed' }, { status: 500 });

  return NextResponse.json({ ok: true, improved: true, best: score, name: profile.display_name });
}
