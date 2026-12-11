import { getAllResultPaths } from '@/lib/results';
import { cap } from '@/lib/static-params';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { ArrowLeft } from 'lucide-react';
import { SITE_URL } from '@/lib/constants';
import {
  BB_ROOT, getHoopsSeries, hoopsRecord, hoopsScore, seasonLabel, splitExhibitions,
} from '@/lib/basketball';

/* Cached for a day — see outputs/retune_ttl.mjs and lib/static-params.ts.
   Edits through the admin UI call revalidatePath and appear at once. */
export const revalidate = 86400;

export async function generateMetadata({
  params,
}: { params: { opponent: string } }): Promise<Metadata> {
  const data = await getHoopsSeries(params.opponent);
  if (!data) return { title: 'Not found' };

  const counted = data.games.filter((g) => !g.is_exhibition);
  const rec = hoopsRecord(counted);
  const title = `Michigan vs. ${data.opponent}: Basketball Series History`;
  const description =
    `Every Michigan men's basketball meeting with ${data.opponent}. ` +
    `Michigan leads the logged series ${rec.label}.`.replace(
      'leads',
      rec.wins > rec.losses ? 'leads' : rec.wins < rec.losses ? 'trails' : 'is level in',
    );

  return {
    title,
    description,
    alternates: { canonical: `${BB_ROOT}/results/vs/${params.opponent}` },
    openGraph: {
      title, description,
      url: `${SITE_URL}${BB_ROOT}/results/vs/${params.opponent}`, type: 'website',
    },
  };
}

export default async function BasketballSeriesPage({
  params,
}: { params: { opponent: string } }) {
  const data = await getHoopsSeries(params.opponent);
  if (!data) notFound();

  const { opponent, games } = data;
  const { counted, exhibitions } = splitExhibitions(games);
  const rec = hoopsRecord(counted);

  return (
    <>
      <section className="relative overflow-hidden bg-navy py-14 text-white">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_80%_-20%,rgba(255,203,5,0.24),transparent_58%)]" />
        <div className="field-grain absolute inset-0 opacity-70" />

        <div className="container-page relative">
          <nav aria-label="Breadcrumb" className="mb-6">
            <ol className="flex flex-wrap items-center gap-1.5 text-[13px] font-semibold text-slate-300">
              <li><Link href={BB_ROOT} className="transition hover:text-maize">Basketball</Link></li>
              <li aria-hidden className="text-slate-500">/</li>
              <li>
                <Link href={`${BB_ROOT}/results`} className="flex items-center gap-1 transition hover:text-maize">
                  <ArrowLeft size={13} /> Every game
                </Link>
              </li>
            </ol>
          </nav>

          <span className="chip bg-maize text-navy-700">The series</span>
          <h1 className="mt-3 max-w-3xl font-display text-[34px] font-bold leading-[1.08] tracking-tight sm:text-[44px]">
            Michigan vs. {opponent}
          </h1>

          <div className="mt-8 flex flex-wrap items-end gap-8 border-t border-white/15 pt-6">
            <div>
              <p className="font-display text-[34px] font-bold leading-none text-maize">{rec.label}</p>
              <p className="mt-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                Logged series record
              </p>
            </div>
            <div>
              <p className="font-display text-[17px] font-bold leading-none text-white">
                {counted.length}
              </p>
              <p className="mt-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                {counted.length === 1 ? 'Meeting' : 'Meetings'}
              </p>
            </div>
          </div>
        </div>
        <div className="absolute bottom-0 h-1.5 w-full bg-maize" />
      </section>

      <section className="container-page max-w-3xl py-12">
        <p className="text-[14px] leading-relaxed text-slate-500">
          This page builds itself from the game log, so it grows every time another
          Michigan&ndash;{opponent} game is recorded. The record above counts only the games
          logged here, not the full history of the series.
        </p>

        <ul className="mt-8 grid gap-2">
          {[...counted, ...exhibitions].map((g) => {
            const score = hoopsScore(g);
            return (
              <li key={g.slug}>
                <Link
                  href={`${BB_ROOT}/results/${g.slug}`}
                  className="row-raised group flex flex-wrap items-center gap-x-4 gap-y-1.5 px-4 py-3"
                >
                  <span className="w-[70px] shrink-0 font-mono text-[12.5px] text-slate-400">
                    {seasonLabel(g.season)}
                  </span>
                  <span className="min-w-0 flex-1 font-semibold text-navy transition group-hover:text-navy-500">
                    {g.headline ?? (g.site === 'away' ? `at ${opponent}` : g.site === 'neutral' ? `${opponent} (neutral)` : `vs. ${opponent}`)}
                  </span>
                  {g.is_exhibition && (
                    <span className="chip bg-slate-100 text-slate-500">Exhibition</span>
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
      </section>
    </>
  );
}

/*
 * Without this the route is rendered on demand and never cached, whatever
 * `revalidate` says — see lib/static-params.ts for the measurements.
 * Paths beyond the budget still work; they are cached on first request.
 */
export async function generateStaticParams() {
  const { opponents } = await getAllResultPaths('basketball');
  return cap(opponents).map((opponent) => ({ opponent }));
}
