import Link from 'next/link';
import { ArrowLeft, PenLine } from 'lucide-react';
import RosterBrowser from '@/components/pro/roster-browser';
import AdminOnly from '@/components/admin-only';
import { getProArticles, getProPlayers, getProSettings, standing } from '@/lib/pro';
import type { League } from '@/lib/database.types';

/**
 * One league's roster, shared by /pro/nfl and /pro/nba.
 *
 * The two pages differ only in copy and which figure from pro_settings is the
 * headline, so they are one component with two thin routes rather than two
 * near-identical files that drift.
 */

export const LEAGUE_COPY: Record<League, {
  sport: string; kicker: string; title: string; blurb: string; description: string;
}> = {
  nfl: {
    sport: 'Football',
    kicker: 'Sundays',
    title: 'Pro Blue — Football',
    blurb:
      'Every former Wolverine on an NFL roster, practice squad or injured reserve — what they did in Ann Arbor, and how they got there.',
    description:
      'Every former Michigan Wolverine in the NFL — club, roster standing, Michigan career and draft, with a profile for each.',
  },
  nba: {
    sport: 'Basketball',
    kicker: 'The hardwood',
    title: 'Pro Blue — Basketball',
    blurb:
      'Every former Wolverine on an NBA roster or two-way contract — what they did in Ann Arbor, and how they got there.',
    description:
      'Every former Michigan Wolverine in the NBA — club, contract, Michigan career and draft, with a profile for each.',
  },
};

export default async function LeagueHub({ league }: { league: League }) {
  const copy = LEAGUE_COPY[league];

  /*
   * No getProfile() in here.
   *
   * This component is shared by /pro/nfl and /pro/nba, and the getProfile()
   * that used to sit in this Promise.all read cookies during the render —
   * which opted both routes out of static rendering. They are the two largest
   * documents on the site at roughly 449 KB each, and every single request
   * was re-rendering and shipping one from the origin.
   *
   * It was here to decide whether to draw two "Manage" links. <AdminOnly>
   * decides that in the browser instead. The same mistake was taken out of
   * the page routes in f2dcd88; it survived in here because
   * check-static-routes.mjs only scanned app/**\/page.tsx and never followed
   * an import into components/. The guard now follows imports.
   */
  const [players, articles, settings] = await Promise.all([
    getProPlayers(league),
    getProArticles(4),
    getProSettings(),
  ]);

  /*
   * Two different numbers, deliberately not conflated.
   *
   * The hand-typed figure in pro_settings is how many Wolverines are actually
   * on rosters in this league. How many profiles exist here is a separate,
   * usually smaller number and is labelled as such.
   */
  const leagueFigure = league === 'nfl' ? settings?.nfl_active : settings?.nba_active;
  const onRoster = players.filter((p) => standing(p) !== 'free-agent').length;

  return (
    <>
      <section className="relative overflow-hidden bg-navy py-14 text-white">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_80%_-20%,rgba(255,203,5,0.24),transparent_58%)]" />
        <div className="field-grain absolute inset-0 opacity-70" />

        <div className="container-page relative">
          <nav aria-label="Breadcrumb" className="mb-6">
            <ol className="flex flex-wrap items-center gap-1.5 text-[13px] font-semibold text-slate-300">
              <li>
                <Link href="/pro" className="flex items-center gap-1 transition hover:text-maize">
                  <ArrowLeft size={13} /> Pro Blue
                </Link>
              </li>
            </ol>
          </nav>

          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-maize">
            {copy.kicker}
          </p>
          <h1 className="mt-2 max-w-3xl font-display text-[34px] font-bold leading-[1.08] tracking-tight sm:text-[46px]">
            Wolverines in the {league.toUpperCase()}
          </h1>
          <p className="mt-4 max-w-2xl text-[17px] leading-relaxed text-slate-300">
            {copy.blurb}
          </p>

          <div className="mt-8 border-t border-white/15 pt-6">
            <div className="flex flex-wrap items-end gap-8">
              {typeof leagueFigure === 'number' && (
                <Figure value={leagueFigure} label={`In the ${league.toUpperCase()}`} accent />
              )}
              {onRoster > 0 && <Figure value={onRoster} label="On a roster here" />}
              {players.length > 0 && (
                <Figure value={players.length} label="Profiles here" muted />
              )}
              <AdminOnly>
                <Link href="/pro/manage" className="btn-primary btn-sm ml-auto">
                  <PenLine size={14} /> Manage
                </Link>
              </AdminOnly>
            </div>

            {settings?.figures_note && (
              <p className="mt-4 text-[12.5px] text-slate-400">{settings.figures_note}</p>
            )}
          </div>
        </div>
        <div className="absolute bottom-0 h-1.5 w-full bg-maize" />
      </section>

      {players.length === 0 ? (
        <section className="container-page py-12">
          <div className="card-raised px-6 py-16 text-center">
            <h2 className="font-display text-lg font-bold text-navy">Nothing here yet</h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-500">
              This page is built and ready &mdash; players get added one at a time.
            </p>
            <AdminOnly>
              <Link href="/pro/manage" className="btn-primary btn-sm mt-5">
                <PenLine size={14} /> Add the first player
              </Link>
            </AdminOnly>
          </div>
        </section>
      ) : (
        /* One league, so the league chips would all say the same thing. */
        <RosterBrowser players={players} hideLeagueFilter />
      )}

      {articles.length > 0 && (
        <section className="border-t border-[var(--line)] bg-slate-50/60">
          <div className="container-page py-12">
            <div className="flex flex-wrap items-center gap-4">
              <h2 className="font-display text-[24px] font-bold text-navy">
                Latest from Pro Blue
              </h2>
              <span className="h-px flex-1 bg-[var(--line)]" />
              <Link
                href="/blog?team=problue"
                className="text-[13px] font-bold text-navy-500 hover:underline"
              >
                All Pro Blue stories
              </Link>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {articles.map((a) => (
                <Link key={a.slug} href={`/blog/${a.slug}`} className="card-raised group block p-5">
                  <h3 className="font-display text-[17px] font-bold leading-snug text-navy transition group-hover:text-navy-500">
                    {a.title}
                  </h3>
                  {a.excerpt && (
                    <p className="mt-1.5 line-clamp-2 text-[14px] leading-relaxed text-slate-600">
                      {a.excerpt}
                    </p>
                  )}
                  <p className="mt-2.5 text-[12px] text-slate-400">
                    {a.published_at
                      ? new Date(a.published_at).toLocaleDateString('en-US', {
                          month: 'short', day: 'numeric', year: 'numeric',
                        })
                      : null}
                    {' · '}{a.read_minutes} min read
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="container-page pb-14">
        <p className="text-[13.5px] text-slate-500">
          Looking for {league === 'nfl' ? 'basketball' : 'football'}?{' '}
          <Link
            href={league === 'nfl' ? '/pro/nba' : '/pro/nfl'}
            className="font-bold text-navy-500 hover:underline"
          >
            Wolverines in the {league === 'nfl' ? 'NBA' : 'NFL'}
          </Link>
          .
        </p>
      </section>
    </>
  );
}

function Figure({
  value, label, accent, muted,
}: { value: number; label: string; accent?: boolean; muted?: boolean }) {
  return (
    <div>
      <p
        className={`font-display font-bold leading-none ${
          muted ? 'text-[24px] text-slate-400' : 'text-[34px]'
        } ${accent ? 'text-maize' : muted ? '' : 'text-white'}`}
      >
        {value}
      </p>
      <p className="mt-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
        {label}
      </p>
    </div>
  );
}
