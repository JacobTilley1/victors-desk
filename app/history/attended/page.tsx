import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowLeft, Ticket } from 'lucide-react';

import { getProfile } from '@/lib/auth';
import { attendanceSummary, gameLines, getMyAttendanceAll } from '@/lib/attendance';
import AttendedTabs from '@/components/attendance/attended-tabs';

/*
 * A page that exists only for the person looking at it, so it is rendered
 * fresh every time and kept out of the index. No `revalidate`: a cached copy
 * of one fan's collection served to another would be the worst possible bug
 * in a feature built on "your notes are private".
 */
export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Games I’ve Attended',
  description: 'The Michigan games you were at — your seat, who you were with, and what you remember.',
  alternates: { canonical: '/history/attended' },
  robots: { index: false, follow: false },
};

export default async function AttendedPage() {
  const profile = await getProfile();

  if (!profile) {
    return (
      <>
        <Hero signedIn={false} />
        <section className="container-page max-w-2xl py-16">
          <div className="card-raised p-10 text-center">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-navy text-maize">
              <Ticket size={26} />
            </span>
            <h2 className="mt-5 font-display text-[22px] font-bold text-navy">
              Sign in to start your collection
            </h2>
            <p className="mx-auto mt-2.5 max-w-md text-[15px] leading-relaxed text-slate-600">
              Log the games you were at, note where you sat and who you were with, and
              keep the memory with the record of the game. Everything you write here is
              private to you.
            </p>
            <Link
              href="/login?next=/history/attended"
              rel="nofollow"
              className="btn-primary btn-sm mt-6"
            >
              <Ticket size={14} /> Sign in
            </Link>
          </div>
        </section>
      </>
    );
  }

  const entries = await getMyAttendanceAll();

  const split = {
    football: entries.filter((e) => e.sport === 'football'),
    basketball: entries.filter((e) => e.sport === 'basketball'),
  };

  /* Only the games this fan logged, and only the columns the list draws. */
  const [fbGames, bbGames] = await Promise.all([
    gameLines('football', split.football.map((e) => e.game_slug)),
    gameLines('basketball', split.basketball.map((e) => e.game_slug)),
  ]);
  const gamesBySport = { football: fbGames, basketball: bbGames };

  /*
   * Serialised down to what the tab component renders. The whole game row
   * carries a write-up each, and a fan with sixty games logged would
   * otherwise ship sixty articles to the browser to draw sixty lines.
   */
  const rows = (sport: 'football' | 'basketball') =>
    split[sport]
      .map((e) => {
        const g = gamesBySport[sport].get(e.game_slug);
        return { entry: e, game: g ?? null };
      })
      .sort((a, b) => (b.game?.game_date ?? '').localeCompare(a.game?.game_date ?? ''));

  return (
    <>
      <Hero signedIn name={profile.display_name} total={entries.length} />
      <AttendedTabs
        football={{
          rows: rows('football'),
          summary: attendanceSummary(split.football, gamesBySport.football),
        }}
        basketball={{
          rows: rows('basketball'),
          summary: attendanceSummary(split.basketball, gamesBySport.basketball),
        }}
      />
    </>
  );
}

function Hero({
  signedIn, name, total,
}: { signedIn: boolean; name?: string; total?: number }) {
  return (
    <section className="relative overflow-hidden bg-navy py-14 text-white">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_80%_-20%,rgba(255,203,5,0.24),transparent_58%)]" />
      <div className="field-grain absolute inset-0 opacity-70" />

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

        <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.22em] text-maize">
          <Ticket size={13} /> Your collection
        </p>
        <h1 className="mt-3 max-w-3xl font-display text-[34px] font-bold leading-[1.08] tracking-tight sm:text-[46px]">
          Games I&rsquo;ve Attended
        </h1>
        <p className="mt-4 max-w-2xl text-[17px] leading-relaxed text-slate-300">
          {signedIn
            ? `Every Michigan game you were at, ${name?.split(' ')[0] ?? 'kept'} — the seat, the company and the memory. Only you can see any of this.`
            : 'Every Michigan game you were at — the seat, the company and the memory, kept alongside the record of the game itself.'}
        </p>

        {signedIn && typeof total === 'number' && total > 0 && (
          <p className="mt-6 border-t border-white/15 pt-5 font-display text-[30px] font-bold leading-none text-maize">
            {total} <span className="text-[14px] font-semibold uppercase tracking-[0.14em] text-slate-400">
              {total === 1 ? 'game logged' : 'games logged'}
            </span>
          </p>
        )}
      </div>
      <div className="absolute bottom-0 h-1.5 w-full bg-maize" />
    </section>
  );
}
