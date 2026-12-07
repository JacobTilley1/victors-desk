import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowLeft, ArrowRight, BookOpen, ClipboardList, Swords, Trophy, Users } from 'lucide-react';

export const revalidate = 60;

import { getHistoryPages } from '@/lib/history';
import { getCoaches, recordLabel } from '@/lib/coaches';
import { getGames, recordString, tally } from '@/lib/results';
import { SITE, SITE_URL } from '@/lib/constants';

const TITLE = 'Michigan Football History';
const DESCRIPTION =
  'A reference archive of Michigan football — every season, the full history of The Game against Ohio State and the Paul Bunyan Trophy, a game-by-game log, and every head coach.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/history/football' },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: `${SITE_URL}/history/football`,
    type: 'website',
  },
};

/*
 * The cards come from history_pages so a new section appears here without a
 * code change, but the icons and the running order are the site's, not the
 * database's.
 */
const ICONS: Record<string, React.ReactNode> = {
  seasons: <BookOpen size={22} />,
  'the-game': <Swords size={22} />,
  'michigan-state': <Trophy size={22} />,
  results: <ClipboardList size={22} />,
  coaches: <Users size={22} />,
};

export default async function FootballHistoryHub() {
  const [pages, games, coaches] = await Promise.all([
    getHistoryPages('football'),
    getGames(),
    getCoaches(),
  ]);

  const logged = tally(games);
  const current = coaches.find((c) => c.is_current);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: TITLE,
    url: `${SITE_URL}/history/football`,
    description: DESCRIPTION,
    isPartOf: { '@type': 'WebSite', name: SITE.name, url: SITE_URL },
    hasPart: pages.map((p) => ({
      '@type': 'WebPage',
      name: p.title,
      url: `${SITE_URL}/history/${p.slug}`,
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <section className="relative overflow-hidden bg-navy py-16 text-white sm:py-[72px]">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_20%_-10%,rgba(255,203,5,0.26),transparent_58%)]" />
        <div className="field-grain absolute inset-0 opacity-70" />
        <div className="absolute -right-20 top-10 h-72 w-72 rounded-full bg-maize/10 blur-3xl" />

        <div className="container-page relative">
          <nav aria-label="Breadcrumb" className="mb-6">
            <ol className="flex flex-wrap items-center gap-1.5 text-[13px] font-semibold text-slate-300">
              <li>
                <Link href="/history" className="flex items-center gap-1 transition hover:text-maize">
                  <ArrowLeft size={13} /> The archive
                </Link>
              </li>
            </ol>
          </nav>

          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-maize">
            The gridiron
          </p>
          <h1 className="mt-3 max-w-3xl font-display text-[36px] font-bold leading-[1.06] tracking-tight sm:text-[48px]">
            Michigan football,
            <span className="block text-maize">season by season.</span>
          </h1>
          <p className="mt-5 max-w-2xl text-[17px] leading-relaxed text-slate-300">
            Every season, both rivalries that matter most, a game-by-game log and every
            head coach the program has had.
          </p>

          {(games.length > 0 || coaches.length > 0) && (
            <div className="mt-9 flex flex-wrap items-end gap-9 border-t border-white/15 pt-6">
              {games.length > 0 && (
                <Stat value={recordString(logged)} label="Across every logged game" />
              )}
              {games.length > 0 && <Stat value={String(games.length)} label="Games logged" small />}
              {current && (
                <Stat
                  value={current.name}
                  label={recordLabel(current) ? `Current coach · ${recordLabel(current)}` : 'Current coach'}
                  small
                />
              )}
            </div>
          )}
        </div>
        <div className="absolute bottom-0 h-1.5 w-full bg-maize" />
      </section>

      <section className="container-page py-14">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {pages.map((p, i) => (
            <Link
              key={p.id}
              href={`/history/${p.slug}`}
              className="card-raised group animate-fade-up block p-7"
              style={{ animationDelay: `${i * 70}ms` }}
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-navy text-maize transition group-hover:bg-maize group-hover:text-navy">
                {ICONS[p.slug] ?? <BookOpen size={22} />}
              </div>

              {p.kicker && (
                <p className="mt-5 text-[11px] font-bold uppercase tracking-[0.18em] text-maize-700">
                  {p.kicker}
                </p>
              )}
              <h2 className="mt-1.5 font-display text-[21px] font-bold leading-tight text-navy">
                {p.title}
              </h2>
              {p.subtitle && (
                <p className="mt-2.5 text-[14px] leading-relaxed text-slate-500">{p.subtitle}</p>
              )}

              <span className="mt-5 inline-flex items-center gap-1.5 text-[13px] font-bold text-navy-500 transition group-hover:text-navy">
                Open the record
                <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
              </span>
            </Link>
          ))}
        </div>

        {pages.length === 0 && (
          <p className="card-raised p-10 text-center text-sm text-slate-500">
            No reference pages yet &mdash; run migration 006 to create them.
          </p>
        )}

        <p className="mt-10 text-[13.5px] text-slate-500">
          Looking for basketball?{' '}
          <Link href="/history/basketball" className="font-bold text-navy-500 hover:underline">
            The basketball archive is here
          </Link>
          .
        </p>
      </section>
    </>
  );
}

function Stat({ value, label, small }: { value: string; label: string; small?: boolean }) {
  return (
    <div>
      <p
        className={`font-display font-bold leading-none ${
          small ? 'text-[19px] text-white' : 'text-[32px] text-maize'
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
