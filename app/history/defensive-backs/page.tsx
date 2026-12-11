import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowLeft, Shield } from 'lucide-react';

/* Cached for an hour — see outputs/retune_ttl.mjs and lib/static-params.ts.
   Edits through the admin UI call revalidatePath and appear at once. */
export const revalidate = 3600;

import { getHistoryPage } from '@/lib/history';
import { getPeople } from '@/lib/people';
import PeopleBrowser from '@/components/history/people-browser';
import { SITE, SITE_URL } from '@/lib/constants';

const TITLE = 'Every Michigan Defensive Back';
const DESCRIPTION =
  'A hundred and forty Wolverines in the secondary, from the two-way era to the present — interceptions, tackles and pass breakups where the record preserves them.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/history/defensive-backs' },
  openGraph: {
    title: TITLE, description: DESCRIPTION,
    url: `${SITE_URL}/history/defensive-backs`, type: 'website',
  },
};

export default async function Page() {
  const [page, people] = await Promise.all([
    getHistoryPage('defensive-backs'),
    getPeople('defensive-back'),
  ]);

  /*
   * This archive is explicit that a dash is not a zero, so a count of men
   * "with a figure" is read off the stated fact rather than off `metric`,
   * which cannot tell an unknown from a genuine nought.
   */
  const stated = (p: (typeof people)[number]) =>
    p.facts.find((f) => f.label === 'Interceptions')?.value?.trim();
  const established = people.filter(
    (p) => stated(p) && !/^(not established|\u2014|-)$/i.test(stated(p)!),
  ).length;
  const top = people.filter((p) => p.is_highlight).length;
  const total = people.reduce((a, p) => a + Math.max(p.metric, 0), 0);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: TITLE,
    url: `${SITE_URL}/history/defensive-backs`,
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
            <Shield size={13} /> {page?.page.kicker ?? 'The last line'}
          </p>
          <h1 className="mt-3 max-w-3xl font-display text-[34px] font-bold leading-[1.08] tracking-tight sm:text-[46px]">
            {page?.page.title ?? TITLE}
          </h1>
          <p className="mt-4 max-w-2xl text-[17px] leading-relaxed text-slate-300">
            {page?.page.subtitle ?? DESCRIPTION}
          </p>

          <div className="mt-8 flex flex-wrap items-end gap-9 border-t border-white/15 pt-6">
            <Stat value={String(people.length)} label="defensive backs" accent />
            <Stat value={String(established)} label="with an interception total" />
            <Stat value={total.toLocaleString('en-US')} label="interceptions between them" />
            <Stat value={String(top)} label="ten or more picks" />
          </div>
        </div>
        <div className="absolute bottom-0 h-1.5 w-full bg-maize" />
      </section>

      {page?.page.intro_html && (
        <section className="container-page max-w-3xl pt-10">
          <div className="prose-mich" dangerouslySetInnerHTML={{ __html: page.page.intro_html }} />
        </section>
      )}

      <PeopleBrowser kind="defensive-back" people={people} />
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
