import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowLeft } from 'lucide-react';
import { SITE_URL } from '@/lib/constants';
import type { HistoryGame } from '@/lib/database.types';
import {
  BB_ROOT, getHoopsGames, getHoopsOpponents, getHoopsPages, hoopsMatchup, hoopsRecord,
  hoopsScore, seasonLabel, splitExhibitions,
} from '@/lib/basketball';

/* Cached for an hour — see outputs/retune_ttl.mjs and lib/static-params.ts.
   Edits through the admin UI call revalidatePath and appear at once. */
export const revalidate = 3600;

const TITLE = 'Every Michigan Basketball Game';
const DESCRIPTION =
  'A game-by-game log of Michigan men’s basketball — score, opponent, site and what happened. Preseason exhibitions are marked and never counted.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: `${BB_ROOT}/results` },
  openGraph: {
    title: TITLE, description: DESCRIPTION,
    url: `${SITE_URL}${BB_ROOT}/results`, type: 'website',
  },
};

export default async function BasketballResultsIndex() {
  const [games, opponents, pages] = await Promise.all([
    getHoopsGames(),
    getHoopsOpponents(),
    getHoopsPages(),
  ]);
  const page = pages.find((p) => p.slug === 'basketball-results');

  /* Newest season first, games in schedule order within it. */
  const seasons = new Map<number, HistoryGame[]>();
  for (const g of games) {
    const list = seasons.get(g.season) ?? [];
    list.push(g);
    seasons.set(g.season, list);
  }
  const grouped = Array.from(seasons.entries()).sort((a, b) => b[0] - a[0]);
  const overall = hoopsRecord(games);

  return (
    <>
      <section className="relative overflow-hidden bg-navy py-14 text-white">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_80%_-20%,rgba(255,203,5,0.24),transparent_58%)]" />
        <div className="field-grain absolute inset-0 opacity-70" />

        <div className="container-page relative">
          <nav aria-label="Breadcrumb" className="mb-6">
            <ol className="flex flex-wrap items-center gap-1.5 text-[13px] font-semibold text-slate-300">
              <li><Link href="/history" className="transition hover:text-maize">History</Link></li>
              <li aria-hidden className="text-slate-500">/</li>
              <li>
                <Link prefetch={false} href={BB_ROOT} className="flex items-center gap-1 transition hover:text-maize">
                  <ArrowLeft size={13} /> Basketball
                </Link>
              </li>
            </ol>
          </nav>

          <span className="chip bg-maize text-navy-700">{page?.kicker ?? 'The complete record'}</span>
          <h1 className="mt-3 max-w-3xl font-display text-[34px] font-bold leading-[1.08] tracking-tight sm:text-[44px]">
            {page?.title ?? TITLE}
          </h1>
          <p className="mt-4 max-w-2xl text-[17px] leading-relaxed text-slate-300">
            {page?.subtitle ?? DESCRIPTION}
          </p>

          {games.length > 0 && (
            <div className="mt-8 flex flex-wrap items-end gap-8 border-t border-white/15 pt-6">
              <div>
                <p className="font-display text-[32px] font-bold leading-none text-maize">
                  {overall.label}
                </p>
                <p className="mt-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                  Across every logged game
                </p>
              </div>
              <div>
                <p className="font-display text-[17px] font-bold leading-none text-white">
                  {games.length}
                </p>
                <p className="mt-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                  Games logged
                </p>
              </div>
            </div>
          )}
        </div>
        <div className="absolute bottom-0 h-1.5 w-full bg-maize" />
      </section>

      <section className="container-page py-12">
        {page?.intro_html && (
          <div className="prose-mich mb-10 max-w-3xl" dangerouslySetInnerHTML={{ __html: page.intro_html }} />
        )}

        {games.length === 0 ? (
          <p className="text-[15px] text-slate-500">
            Games are being logged one at a time. Check back shortly.
          </p>
        ) : (
          grouped.map(([season, list]) => {
            const { counted, exhibitions } = splitExhibitions(list);
            const rec = hoopsRecord(list);
            return (
              <div key={season} className="mb-12">
                <div className="mb-4 flex flex-wrap items-center gap-3">
                  <h2 className="font-display text-[22px] font-bold text-navy">
                    <Link prefetch={false} href={`${BB_ROOT}/seasons/${season}`} className="hover:underline">
                      {seasonLabel(season)}
                    </Link>
                  </h2>
                  <span className="chip bg-slate-100 text-slate-600 font-mono">{rec.label}</span>
                </div>

                <ul className="grid gap-2">
                  {[...counted, ...exhibitions].map((g) => {
                    const score = hoopsScore(g);
                    return (
                      <li key={g.slug}>
                        <Link prefetch={false}
                          href={`${BB_ROOT}/results/${g.slug}`}
                          className="row-raised group flex flex-wrap items-center gap-x-4 gap-y-1.5 px-4 py-3"
                        >
                          <span className="w-[72px] shrink-0 font-mono text-[12.5px] text-slate-400">
                            {g.game_date
                              ? new Date(`${g.game_date}T12:00:00`).toLocaleDateString('en-US', {
                                  month: 'short', day: 'numeric',
                                })
                              : '—'}
                          </span>
                          <span className="min-w-0 flex-1 font-semibold text-navy transition group-hover:text-navy-500">
                            {hoopsMatchup(g)}
                          </span>
                          {g.is_exhibition && (
                            <span className="chip bg-slate-100 text-slate-500">Exhibition</span>
                          )}
                          {g.stage && !g.is_exhibition && (
                            <span className="hidden text-[12.5px] text-slate-500 sm:inline">{g.stage}</span>
                          )}
                          <span
                            className={`w-[108px] shrink-0 text-right font-mono text-[13.5px] font-bold ${
                              g.result === 'W' ? 'win' : g.result === 'L' ? 'loss' : 'tie'
                            }`}
                          >
                            {score ?? '—'}
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })
        )}

        {opponents.length > 0 && (
          <div className="border-t border-[var(--line)] pt-10">
            <h2 className="font-display text-[22px] font-bold text-navy">By opponent</h2>
            <p className="mt-1.5 text-[13.5px] text-slate-500">
              Every meeting with one team, in one place.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {opponents.map((o) => (
                <Link prefetch={false}
                  key={o.slug}
                  href={`${BB_ROOT}/results/vs/${o.slug}`}
                  className="chip border border-[var(--line)] bg-white text-navy hover:bg-maize-50"
                >
                  {o.opponent}
                  <span className="ml-1 text-slate-400">{o.count}</span>
                </Link>
              ))}
            </div>
          </div>
        )}
      </section>
    </>
  );
}
