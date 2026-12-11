import Link from 'next/link';
import type { Metadata } from 'next';
import {
  ArrowLeft, Award, Blocks, BookOpen, ClipboardList, Footprints, Hand, Shield, Swords, Trophy, Users,
} from 'lucide-react';
import SectionCard, { type SectionMotif } from '@/components/history/section-card';
import AttendedPromo from '@/components/attendance/attended-promo';

/* Cached for an hour — see outputs/retune_ttl.mjs and lib/static-params.ts.
   Edits through the admin UI call revalidatePath and appear at once. */
export const revalidate = 3600;

import { entryCountsByPage, getHistoryPages } from '@/lib/history';
import { getCoaches, recordLabel } from '@/lib/coaches';
import { getGames, recordString, tally } from '@/lib/results';
import { getPeople } from '@/lib/people';
import { SITE, SITE_URL } from '@/lib/constants';

const TITLE = 'Michigan Football History';
const DESCRIPTION =
  'A reference archive of Michigan football — every season, the full history of The Game against Ohio State and the Paul Bunyan Trophy, a game-by-game log, every head coach, and every All-American, quarterback, running back, defensive back and offensive lineman on record.';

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
 * code change, but the icons, the artwork and the running order are the
 * site's, not the database's.
 *
 * Order matters: the game log, the seasons and the coaches are the three
 * people come for, so they lead and the two rivalry pages follow. Anything
 * the database adds that isn't listed here sorts to the end.
 */
const ORDER = [
  'results', 'seasons', 'coaches',
  'all-americans', 'quarterbacks', 'running-backs',
  'defensive-backs', 'offensive-linemen',
  'the-game', 'michigan-state',
];

const ART: Record<string, { icon: React.ReactNode; motif: SectionMotif; unit: string }> = {
  results:          { icon: <ClipboardList size={24} />, motif: 'yardlines', unit: 'games' },
  seasons:          { icon: <BookOpen size={24} />,      motif: 'ledger',    unit: 'seasons' },
  coaches:          { icon: <Users size={24} />,         motif: 'sideline',  unit: 'coaches' },
  'all-americans':  { icon: <Award size={24} />,          motif: 'hashmarks', unit: 'honorees' },
  quarterbacks:     { icon: <Hand size={24} />,           motif: 'yardlines', unit: 'starters' },
  'running-backs':  { icon: <Footprints size={24} />,     motif: 'ledger',    unit: 'ball carriers' },
  'defensive-backs':   { icon: <Shield size={24} />,      motif: 'hashmarks', unit: 'defensive backs' },
  'offensive-linemen': { icon: <Blocks size={24} />,      motif: 'sideline',  unit: 'linemen' },
  'the-game':       { icon: <Swords size={24} />,        motif: 'hashmarks', unit: 'meetings' },
  'michigan-state': { icon: <Trophy size={24} />,        motif: 'sideline',  unit: 'meetings' },
};

export default async function FootballHistoryHub() {
  const [allPages, games, coaches, counts, allAmericans, quarterbacks, runningBacks,
    defensiveBacks, offensiveLinemen] = await Promise.all([
    getHistoryPages('football'),
    getGames(),
    getCoaches(),
    entryCountsByPage('football'),
    getPeople('all-american'),
    getPeople('quarterback'),
    getPeople('running-back'),
    getPeople('defensive-back'),
    getPeople('offensive-lineman'),
  ]);

  const rank = (slug: string) => {
    const i = ORDER.indexOf(slug);
    return i === -1 ? ORDER.length : i;
  };
  const pages = [...allPages].sort((a, b) => rank(a.slug) - rank(b.slug));

  /* The game log, the coaches and the two people directories live in their own
     tables rather than in history_entries, so their counts come from the rows
     themselves. */
  const countFor = (slug: string) =>
    slug === 'results' ? games.length
    : slug === 'coaches' ? coaches.length
    : slug === 'all-americans' ? allAmericans.length
    : slug === 'quarterbacks' ? quarterbacks.length
    : slug === 'running-backs' ? runningBacks.length
    : slug === 'defensive-backs' ? defensiveBacks.length
    : slug === 'offensive-linemen' ? offensiveLinemen.length
    : counts.get(slug) ?? 0;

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
            Every season, both rivalries that matter most, a game-by-game log, every head
            coach the program has had, every All-American it has produced, and the
            quarterbacks, running backs, defensive backs and linemen on record.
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
          {pages.map((p, i) => {
            const art = ART[p.slug];
            return (
              <div key={p.id} className="animate-fade-up" style={{ animationDelay: `${i * 70}ms` }}>
                <SectionCard
                  href={`/history/${p.slug}`}
                  icon={art?.icon ?? <BookOpen size={24} />}
                  kicker={p.kicker}
                  title={p.title}
                  blurb={p.subtitle}
                  count={countFor(p.slug)}
                  unit={art?.unit}
                  featured={art?.motif}
                />
              </div>
            );
          })}
        </div>

        {pages.length === 0 && (
          <p className="card-raised p-10 text-center text-sm text-slate-500">
            No reference pages yet &mdash; run migration 006 to create them.
          </p>
        )}

        <AttendedPromo sport="football" />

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
