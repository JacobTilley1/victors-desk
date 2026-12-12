import Link from 'next/link';
import Image from 'next/image';
import type { Metadata } from 'next';
import { ArrowLeft, Medal, Info } from 'lucide-react';
import { SITE, SITE_URL } from '@/lib/constants';
import { getLeaderboards, getScoreTotals, detailLine, type Board } from '@/lib/games/leaderboard';
import { SignedOutOnly } from '@/components/signed-in-switch';
import { thumbFor } from '@/lib/games/catalog';

/*
 * The global board.
 *
 * Cached for five minutes rather than rendered per request. A leaderboard
 * feels live but almost never changes between two visits, and this is the
 * mistake that made the archive cost real money — see lib/static-params.ts.
 * A new high score shows up within five minutes, which is soon enough.
 *
 * No getProfile() in here: the "sign in to appear" prompt is drawn by
 * <SignedOutOnly>, which decides in the browser, so the page stays static.
 */
export const revalidate = 300;

const TITLE = 'Arcade Leaderboard — Top Scores';
const DESCRIPTION =
  'The global high score table for the Victors’ Desk arcade: the best runs at Buck Country, '
  + 'Wing Country, Fourth and Long, Top Shelf, Upper Deck, Split the Uprights and '
  + 'Keeper’s Nightmare, mode by mode.';

export const metadata: Metadata = {
  title: { absolute: `${TITLE} · ${SITE.name}` },
  description: DESCRIPTION,
  alternates: { canonical: '/games/leaderboard' },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: `${SITE_URL}/games/leaderboard`,
    type: 'website',
  },
};

export default async function LeaderboardPage() {
  const [boards, totals] = await Promise.all([getLeaderboards(10), getScoreTotals()]);

  /* Group by game so each cabinet gets one card with its modes side by side. */
  const byGame = new Map<string, Board[]>();
  for (const b of boards) {
    const list = byGame.get(b.game.slug) ?? [];
    list.push(b);
    byGame.set(b.game.slug, list);
  }

  const anyScores = totals.runs > 0;

  return (
    <>
      <div className="border-b border-[var(--line)] bg-navy py-8 text-white">
        <div className="container-page">
          <Link
            href="/games"
            className="mb-2 flex w-fit items-center gap-1.5 text-[12.5px] font-semibold text-slate-300 transition hover:text-maize"
          >
            <ArrowLeft size={13} /> Games
          </Link>
          <h1 className="flex items-center gap-3 font-display text-[28px] font-bold leading-tight sm:text-[34px]">
            <Medal className="text-maize" size={28} /> Arcade leaderboard
          </h1>
          <p className="mt-2 max-w-2xl text-[14.5px] leading-relaxed text-slate-300">
            Every score here was posted by a signed-in player. Best run per person per mode —
            beat your own and it replaces it.
          </p>

          {anyScores && (
            <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-[12.5px] font-semibold uppercase tracking-[0.14em] text-slate-400">
              <span>{totals.players.toLocaleString('en-US')} players</span>
              <span>{totals.runs.toLocaleString('en-US')} records</span>
              <span>{totals.games.toLocaleString('en-US')} games with scores</span>
            </div>
          )}
        </div>
      </div>

      <div className="container-page py-10">
        <SignedOutOnly>
          <div className="card mb-8 flex gap-4 border-maize/40 bg-maize-50/60 p-5">
            <Info size={20} className="mt-0.5 shrink-0 text-navy" />
            <div>
              <h2 className="font-display text-[16px] font-bold text-navy">
                Sign in to get on the board
              </h2>
              <p className="mt-1.5 text-[14.5px] leading-relaxed text-navy-700">
                You can play everything signed out — scores are kept in your browser either way.
                Signing in is what lets a run be posted here under your name.
              </p>
              <Link href="/login?next=/games/leaderboard" rel="nofollow" className="btn-primary btn-sm mt-4">
                Sign in with Google
              </Link>
            </div>
          </div>
        </SignedOutOnly>

        {!anyScores && (
          <div className="card-raised mb-8 px-6 py-12 text-center">
            <h2 className="font-display text-lg font-bold text-navy">Nobody has posted a score yet</h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-500">
              The boards below are live and empty. Sign in, finish a run in any of the seven games,
              and you will be first on it.
            </p>
            <Link href="/games" className="btn-primary btn-sm mt-5">
              Pick a game
            </Link>
          </div>
        )}

        <div className="space-y-10">
          {Array.from(byGame.entries()).map(([slug, modeBoards]) => {
            const game = modeBoards[0].game;
            return (
              <section key={slug}>
                <div className="mb-4 flex items-center gap-4">
                  <Link href={`/games/${slug}`} className="shrink-0">
                    <Image
                      src={thumbFor(slug)}
                      alt=""
                      width={96}
                      height={64}
                      className="rounded border border-[var(--line)] object-cover"
                    />
                  </Link>
                  <div className="min-w-0">
                    <h2 className="font-display text-[20px] font-bold text-navy">
                      <Link href={`/games/${slug}`} className="hover:underline">
                        {game.name}
                      </Link>
                    </h2>
                    <p className="text-[13px] text-slate-500">
                      {modeBoards.length} ranked {modeBoards.length === 1 ? 'mode' : 'modes'}
                    </p>
                  </div>
                </div>

                <div className="grid gap-4 lg:grid-cols-3">
                  {modeBoards.map((b) => (
                    <ModeBoard key={`${slug}:${b.mode.id}`} board={b} />
                  ))}
                </div>
              </section>
            );
          })}
        </div>

        <p className="mt-12 max-w-2xl text-[13px] leading-relaxed text-slate-400">
          Scores are sent from the browser when a run ends, so this is a record of what people
          reported, checked against a ceiling for each mode and tied to a real account. It is not
          proof a run happened. If something here looks invented, use the contact page and it will
          be removed.
        </p>
      </div>
    </>
  );
}

function ModeBoard({ board }: { board: Board }) {
  const { mode, game, rows } = board;

  return (
    <div className="card-raised overflow-hidden">
      <div className="border-b border-[var(--line)] bg-slate-50/70 px-4 py-3">
        <h3 className="font-display text-[15px] font-bold text-navy">{mode.label}</h3>
        <p className="mt-0.5 text-[12px] leading-snug text-slate-500">{mode.note}</p>
      </div>

      {rows.length === 0 ? (
        <p className="px-4 py-8 text-center text-[13px] text-slate-400">
          No scores yet — first one takes it.
        </p>
      ) : (
        <ol className="divide-y divide-[var(--line)]">
          {rows.map((r) => (
            <li key={`${r.rank}-${r.name}`} className="flex items-center gap-3 px-4 py-2.5">
              <span
                className={`w-5 shrink-0 text-right font-pixel text-[10px] ${
                  r.rank === 1 ? 'text-maize-600' : 'text-slate-400'
                }`}
              >
                {r.rank}
              </span>

              {r.avatar ? (
                /* Avatars come from Google and other hosts, so a plain img
                   rather than next/image: a remote host that is not in
                   next.config's allowlist throws at render time. */
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={r.avatar}
                  alt=""
                  width={22}
                  height={22}
                  className="h-[22px] w-[22px] shrink-0 rounded-full object-cover"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <span className="h-[22px] w-[22px] shrink-0 rounded-full bg-navy/10" />
              )}

              <span className="min-w-0 flex-1 truncate text-[13.5px] font-semibold text-navy">
                {r.name}
              </span>

              <span className="shrink-0 text-right">
                <span className="block font-display text-[14px] font-bold tabular-nums text-navy">
                  {r.score.toLocaleString('en-US')}
                </span>
                {detailLine(r.detail) && (
                  <span className="block text-[11px] text-slate-400">{detailLine(r.detail)}</span>
                )}
              </span>
            </li>
          ))}
        </ol>
      )}

      <div className="border-t border-[var(--line)] px-4 py-2 text-right">
        <Link
          href={`/games/${game.slug}`}
          className="text-[12px] font-semibold text-navy-500 hover:underline"
        >
          Play {game.name} →
        </Link>
      </div>
    </div>
  );
}
