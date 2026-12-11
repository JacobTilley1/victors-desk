import { cap } from '@/lib/static-params';
import Link from 'next/link';
import { linkify } from '@/lib/crosslink';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { SITE, SITE_URL } from '@/lib/constants';
import type { HistoryGame } from '@/lib/database.types';
import { entryTeaser } from '@/lib/history';
import { BB_ROOT, getHoopsSeason, getHoopsSeasons, hoopsMatchup, hoopsScore, seasonLabel, siteSplits, splitExhibitions } from '@/lib/basketball';

/* Cached for a day — see outputs/retune_ttl.mjs and lib/static-params.ts.
   Edits through the admin UI call revalidatePath and appear at once. */
export const revalidate = 86400;

export async function generateMetadata({
  params,
}: { params: { year: string } }): Promise<Metadata> {
  const data = await getHoopsSeason(Number(params.year));
  if (!data) return { title: 'Not found' };

  const { entry: e } = data;
  const label = seasonLabel(e.year);
  /* Search-phrased: people type "michigan basketball 2026 record". */
  const title = `${label} Michigan Basketball${e.record ? `: ${e.record}` : ''}`;
  const description = [
    e.record ? `Michigan finished ${e.record}.` : null,
    e.postseason,
    entryTeaser(e.summary_html, 130),
  ].filter(Boolean).join(' ');

  return {
    title,
    description,
    alternates: { canonical: `${BB_ROOT}/seasons/${e.year}` },
    openGraph: {
      title, description,
      url: `${SITE_URL}${BB_ROOT}/seasons/${e.year}`, type: 'article',
    },
  };
}

export default async function BasketballSeasonPage({
  params,
}: { params: { year: string } }) {
  const year = Number(params.year);
  if (!Number.isInteger(year)) notFound();

  const data = await getHoopsSeason(year);
  if (!data) notFound();

  const { entry: e, games, older, newer } = data;
  const label = seasonLabel(e.year);
  const { counted, exhibitions } = splitExhibitions(games);

  /* Cross-links, basketball dictionary — see lib/crosslink.ts. */
  const body = await linkify(e.summary_html, {
    sport: 'basketball',
    year: e.year,
    selfYear: e.year,
    selfHref: `/history/basketball/seasons/${e.year}`,
  });
  const splits = siteSplits(games);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'SportsSeason',
    name: `${label} Michigan Wolverines men's basketball`,
    startDate: `${e.year - 1}-10-01`,
    endDate: `${e.year}-04-30`,
    sport: 'Basketball',
    url: `${SITE_URL}${BB_ROOT}/seasons/${e.year}`,
    publisher: { '@type': 'Organization', name: SITE.name, url: SITE_URL },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <section className="relative overflow-hidden bg-navy py-14 text-white">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_80%_-20%,rgba(255,203,5,0.24),transparent_58%)]" />
        <div className="field-grain absolute inset-0 opacity-70" />

        <div className="container-page relative">
          <nav aria-label="Breadcrumb" className="mb-6">
            <ol className="flex flex-wrap items-center gap-1.5 text-[13px] font-semibold text-slate-300">
              <li><Link href={BB_ROOT} className="transition hover:text-maize">Basketball</Link></li>
              <li aria-hidden className="text-slate-500">/</li>
              <li>
                <Link href={`${BB_ROOT}/seasons`} className="flex items-center gap-1 transition hover:text-maize">
                  <ArrowLeft size={13} /> Every season
                </Link>
              </li>
            </ol>
          </nav>

          <div className="flex flex-wrap items-center gap-2">
            <span className="chip bg-maize text-navy-700 font-mono">{label}</span>
            {e.postseason && <span className="chip bg-white/15">{e.postseason}</span>}
          </div>

          <h1 className="mt-3 max-w-3xl font-display text-[34px] font-bold leading-[1.08] tracking-tight sm:text-[44px]">
            {e.title ?? `${label} Michigan Basketball`}
          </h1>

          <div className="mt-8 flex flex-wrap items-end gap-8 border-t border-white/15 pt-6">
            {e.record && <Fact label="Record" value={e.record} big />}
            {counted.length > 0 && (
              <>
                <Fact label="Home" value={splits.home.label} />
                <Fact label="True road" value={splits.away.label} />
                <Fact label="Neutral site" value={splits.neutral.label} />
              </>
            )}
            {e.coach && <Fact label="Head coach" value={e.coach} />}
          </div>
        </div>
        <div className="absolute bottom-0 h-1.5 w-full bg-maize" />
      </section>

      <section className="container-page max-w-3xl py-12">
        {e.summary_html ? (
          <div className="prose-mich" dangerouslySetInnerHTML={{ __html: body }} />
        ) : (
          <p className="text-[15px] text-slate-500">A write-up of this season is on the way.</p>
        )}
      </section>

      {counted.length > 0 && (
        <section className="border-t border-[var(--line)] bg-slate-50/60">
          <div className="container-page py-12">
            <h2 className="font-display text-[24px] font-bold text-navy">
              {label} game log
            </h2>
            <p className="mt-1.5 text-[13.5px] text-slate-500">
              {counted.length} games. Select one to read the full account.
            </p>
            <GameTable games={counted} />

            {exhibitions.length > 0 && (
              <>
                <h3 className="mt-10 font-display text-[18px] font-bold text-navy">
                  Preseason exhibitions
                </h3>
                <p className="mt-1.5 text-[13.5px] text-slate-500">
                  Played and recorded, but not counted in the {e.record ?? 'season'} record
                  or in any season statistic.
                </p>
                <GameTable games={exhibitions} />
              </>
            )}
          </div>
        </section>
      )}

      {(older || newer) && (
        <section className="border-t border-[var(--line)]">
          <div className="container-page grid gap-3 py-10 sm:grid-cols-2">
            {older ? (
              <Link
                href={`${BB_ROOT}/seasons/${older.year}`}
                className="card-raised group flex items-center gap-3 p-5"
              >
                <ArrowLeft size={16} className="shrink-0 text-slate-300 transition group-hover:text-navy" />
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                    Previous season
                  </p>
                  <p className="font-display text-[15px] font-bold text-navy">
                    {seasonLabel(older.year)}
                    {older.title ? ` — ${older.title}` : ''}
                  </p>
                </div>
              </Link>
            ) : <div />}

            {newer && (
              <Link
                href={`${BB_ROOT}/seasons/${newer.year}`}
                className="card-raised group flex items-center gap-3 p-5 text-right sm:justify-end"
              >
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                    Next season
                  </p>
                  <p className="font-display text-[15px] font-bold text-navy">
                    {seasonLabel(newer.year)}
                    {newer.title ? ` — ${newer.title}` : ''}
                  </p>
                </div>
                <ArrowRight size={16} className="shrink-0 text-slate-300 transition group-hover:text-navy" />
              </Link>
            )}
          </div>
        </section>
      )}
    </>
  );
}

function GameTable({ games }: { games: HistoryGame[] }) {
  return (
    <div className="mt-5 overflow-x-auto">
      <table className="w-full min-w-[640px] border-collapse text-[14.5px]">
        <thead>
          <tr className="border-b border-[var(--line)] text-left text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500">
            <th className="py-2.5 pr-4">Date</th>
            <th className="py-2.5 pr-4">Opponent</th>
            <th className="py-2.5 pr-4">Result</th>
            <th className="py-2.5">Stage</th>
          </tr>
        </thead>
        <tbody>
          {games.map((g) => {
            const score = hoopsScore(g);
            return (
              <tr key={g.slug} className="border-b border-[var(--line)] last:border-0">
                <td className="whitespace-nowrap py-2.5 pr-4 font-mono text-[13px] text-slate-500">
                  {g.game_date
                    ? new Date(`${g.game_date}T12:00:00`).toLocaleDateString('en-US', {
                        month: 'short', day: 'numeric',
                      })
                    : '—'}
                </td>
                <td className="py-2.5 pr-4">
                  <Link
                    href={`${BB_ROOT}/results/${g.slug}`}
                    className="font-semibold text-navy-500 hover:underline"
                  >
                    {hoopsMatchup(g)}
                  </Link>
                </td>
                <td
                  className={`whitespace-nowrap py-2.5 pr-4 font-mono font-bold ${
                    g.result === 'W' ? 'win' : g.result === 'L' ? 'loss' : 'tie'
                  }`}
                >
                  {score ?? '—'}
                </td>
                <td className="py-2.5 text-[13px] text-slate-500">{g.stage ?? '—'}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function Fact({ label, value, big }: { label: string; value: string; big?: boolean }) {
  return (
    <div>
      <p
        className={`font-display font-bold leading-none ${
          big ? 'text-[34px] text-maize' : 'text-[17px] text-white'
        }`}
      >
        {value}
      </p>
      <p className="mt-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
        {label}
      </p>
    </div>
  );
}

/*
 * Without this the route is rendered on demand and never cached, whatever
 * `revalidate` says — see lib/static-params.ts for the measurements.
 * Paths beyond the budget still work; they are cached on first request.
 */
export async function generateStaticParams() {
  const { entries } = await getHoopsSeasons();
  return cap(entries).map((e) => ({ year: String(e.year) }));
}
