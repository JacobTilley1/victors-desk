import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowLeft, ClipboardList } from 'lucide-react';

/* Cached for an hour — see outputs/retune_ttl.mjs and lib/static-params.ts.
   Edits through the admin UI call revalidatePath and appear at once. */
export const revalidate = 3600;

import { getHistoryPage } from '@/lib/history';
import { getPeople, getPersonSeasons } from '@/lib/people';
import PeopleBrowser from '@/components/history/people-browser';
import { SITE, SITE_URL } from '@/lib/constants';

const TITLE = 'Every Michigan Starting Quarterback';
const DESCRIPTION =
  'Every man to start a game at quarterback for Michigan since 1880 — the seasons, the documented starts, and the evidence behind each figure.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/history/quarterbacks' },
  openGraph: {
    title: TITLE, description: DESCRIPTION,
    url: `${SITE_URL}/history/quarterbacks`, type: 'website',
  },
};

export default async function QuarterbacksPage() {
  const [page, people, seasons] = await Promise.all([
    getHistoryPage('quarterbacks'),
    getPeople('quarterback'),
    getPersonSeasons('quarterback'),
  ]);

  const starts = people.reduce((a, p) => a + p.metric, 0);
  const span = people.length
    ? `${Math.min(...people.map((p) => p.first_year ?? 9999))}–${Math.max(...people.map((p) => p.last_year ?? 0))}`
    : '';

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: TITLE,
    url: `${SITE_URL}/history/quarterbacks`,
    description: DESCRIPTION,
    isPartOf: { '@type': 'WebSite', name: SITE.name, url: SITE_URL },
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
              <li><Link href="/history" className="transition hover:text-maize">History</Link></li>
              <li aria-hidden className="text-slate-500">/</li>
              <li>
                <Link href="/history/football" className="flex items-center gap-1 transition hover:text-maize">
                  <ArrowLeft size={13} /> Football
                </Link>
              </li>
            </ol>
          </nav>

          <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-maize">
            <ClipboardList size={13} /> {page?.page.kicker ?? 'Under centre'}
          </p>
          <h1 className="mt-3 max-w-3xl font-display text-[34px] font-bold leading-[1.08] tracking-tight sm:text-[46px]">
            {page?.page.title ?? TITLE}
          </h1>
          <p className="mt-4 max-w-2xl text-[17px] leading-relaxed text-slate-300">
            {page?.page.subtitle ?? DESCRIPTION}
          </p>

          <div className="mt-8 flex flex-wrap items-end gap-9 border-t border-white/15 pt-6">
            <Stat value={String(people.length)} label="quarterbacks" accent />
            <Stat value={span} label="seasons covered" />
            <Stat value={String(starts)} label="documented starts" />
          </div>
        </div>
        <div className="absolute bottom-0 h-1.5 w-full bg-maize" />
      </section>

      {page?.page.intro_html && (
        <section className="container-page max-w-3xl pt-10">
          <div className="prose-mich" dangerouslySetInnerHTML={{ __html: page.page.intro_html }} />
        </section>
      )}

      <PeopleBrowser kind="quarterback" people={people} />

      {/*
        The year-by-year register. It answers a different question from the
        player list — "who started in 1974" rather than "who was Rick Leach"
        — so it sits under the directory rather than inside anyone's page.
      */}
      {seasons.length > 0 && (
        <section className="border-t border-[var(--line)] bg-slate-50/60">
          <div className="container-page py-12">
            <h2 className="font-display text-[24px] font-bold text-navy">
              Season by season
            </h2>
            <p className="mt-1.5 max-w-2xl text-[13.5px] leading-relaxed text-slate-500">
              Who started, and how many games the records attribute to them. A team
              record is not a starter&rsquo;s record unless every game that year is
              assigned to the same man.
            </p>

            <div className="mt-6 overflow-x-auto">
              <table className="w-full min-w-[640px] border-collapse text-[14.5px]">
                <thead>
                  <tr className="border-b border-[var(--line)] text-left text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500">
                    <th className="py-2.5 pr-4">Season</th>
                    <th className="py-2.5 pr-4">Record</th>
                    <th className="py-2.5 pr-4">Starters</th>
                    <th className="py-2.5">Note</th>
                  </tr>
                </thead>
                <tbody>
                  {seasons.map((s) => (
                    <tr key={s.id} className="border-b border-[var(--line)] last:border-0">
                      <td className="whitespace-nowrap py-2.5 pr-4 font-mono text-[13px] font-bold text-navy">
                        {s.season}
                      </td>
                      <td className="whitespace-nowrap py-2.5 pr-4 font-mono text-[13px] text-slate-500">
                        {s.team_record ?? '—'}
                      </td>
                      <td
                        className="py-2.5 pr-4 [&_a]:font-semibold [&_a]:text-navy-500 [&_a:hover]:underline"
                        dangerouslySetInnerHTML={{ __html: s.starters_html }}
                      />
                      <td className="py-2.5 text-[12.5px] text-slate-400">{s.note ?? ''}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}
    </>
  );
}

function Stat({ value, label, accent }: { value: string; label: string; accent?: boolean }) {
  return (
    <div>
      <p className={`font-display font-bold leading-none ${accent ? 'text-[32px] text-maize' : 'text-[24px] text-white'}`}>
        {value}
      </p>
      <p className="mt-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
        {label}
      </p>
    </div>
  );
}
