import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowLeft, CalendarDays, ClipboardList, Users } from 'lucide-react';
import SectionCard from '@/components/history/section-card';
import AttendedPromo from '@/components/attendance/attended-promo';
import { SITE_URL } from '@/lib/constants';
import { BB_ROOT, getHoopsCoaches, getHoopsGames, getHoopsSeasons, hoopsRecord, seasonLabel } from '@/lib/basketball';

/* Cached for an hour — see outputs/retune_ttl.mjs and lib/static-params.ts.
   Edits through the admin UI call revalidatePath and appear at once. */
export const revalidate = 3600;

const TITLE = 'Michigan Basketball History';
const DESCRIPTION =
  'Every Michigan men’s basketball season, game and head coach — records, scores, tournament runs and the men who ran the program.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: BB_ROOT },
  openGraph: { title: TITLE, description: DESCRIPTION, url: `${SITE_URL}${BB_ROOT}`, type: 'website' },
};

export default async function BasketballHistoryHub() {
  const [{ entries }, games, coaches] = await Promise.all([
    getHoopsSeasons(),
    getHoopsGames(),
    getHoopsCoaches(),
  ]);

  const record = hoopsRecord(games);
  const newest = entries[0];

  /* Same running order as football: the game log, the seasons, the coaches. */
  const sections = [
    {
      href: `${BB_ROOT}/results`,
      icon: <ClipboardList size={24} />,
      motif: 'net' as const,
      kicker: 'The complete record',
      title: 'Every Michigan Basketball Game',
      blurb: 'A game-by-game log. Preseason exhibitions are kept and marked, and never counted.',
      count: games.length,
      unit: games.length === 1 ? 'game' : 'games',
    },
    {
      href: `${BB_ROOT}/seasons`,
      icon: <CalendarDays size={24} />,
      motif: 'ledger' as const,
      kicker: 'Season by season',
      title: 'Every Michigan Basketball Season',
      blurb: 'Year by year through the program — the record, the conference finish and how the postseason ended.',
      count: entries.length,
      unit: entries.length === 1 ? 'season' : 'seasons',
    },
    {
      href: `${BB_ROOT}/coaches`,
      icon: <Users size={24} />,
      motif: 'court' as const,
      kicker: 'The men in charge',
      title: 'Every Michigan Basketball Coach',
      blurb: 'The men who have run the program, from the first bench to the current one.',
      count: coaches.length,
      unit: coaches.length === 1 ? 'coach' : 'coaches',
    },
  ];

  return (
    <>
      <section className="relative overflow-hidden bg-navy py-14 text-white">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_80%_-20%,rgba(255,203,5,0.24),transparent_58%)]" />
        <div className="field-grain absolute inset-0 opacity-70" />

        <div className="container-page relative">
          <nav aria-label="Breadcrumb" className="mb-6">
            <ol className="flex flex-wrap items-center gap-1.5 text-[13px] font-semibold text-slate-300">
              <li>
                <Link href="/history" className="flex items-center gap-1 transition hover:text-maize">
                  <ArrowLeft size={13} /> History
                </Link>
              </li>
            </ol>
          </nav>

          <span className="chip bg-maize text-navy-700">The hardwood</span>
          <h1 className="mt-3 max-w-3xl font-display text-[36px] font-bold leading-[1.06] tracking-tight sm:text-[48px]">
            Michigan Basketball History
          </h1>
          <p className="mt-4 max-w-2xl text-[17px] leading-relaxed text-slate-300">
            {DESCRIPTION}
          </p>

          {(record.wins > 0 || entries.length > 0) && (
            <div className="mt-8 flex flex-wrap items-end gap-8 border-t border-white/15 pt-6">
              {games.length > 0 && (
                <Stat label="Logged record" value={record.label} />
              )}
              {newest && (
                <Stat label="Most recent season" value={seasonLabel(newest.year)} />
              )}
              {newest?.record && <Stat label={seasonLabel(newest.year)} value={newest.record} />}
            </div>
          )}
        </div>
        <div className="absolute bottom-0 h-1.5 w-full bg-maize" />
      </section>

      <section className="container-page py-12">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {sections.map((s, i) => (
            <div key={s.href} className="animate-fade-up" style={{ animationDelay: `${i * 70}ms` }}>
              <SectionCard
                href={s.href}
                icon={s.icon}
                kicker={s.kicker}
                title={s.title}
                blurb={s.blurb}
                count={s.count}
                unit={s.unit}
                featured={s.motif}
              />
            </div>
          ))}
        </div>

        <AttendedPromo sport="basketball" />

        <p className="mt-10 text-[13.5px] text-slate-500">
          Looking for football?{' '}
          <Link href="/history" className="font-bold text-navy-500 hover:underline">
            The football archive is here
          </Link>
          .
        </p>
      </section>
    </>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="font-display text-[26px] font-bold leading-none text-maize">{value}</p>
      <p className="mt-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
        {label}
      </p>
    </div>
  );
}
