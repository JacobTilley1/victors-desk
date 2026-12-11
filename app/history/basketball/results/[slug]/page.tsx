import { getAllResultPaths } from '@/lib/results';
import { cap, newestFirst } from '@/lib/static-params';
import Link from 'next/link';
import { linkify } from '@/lib/crosslink';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { ArrowLeft, ArrowRight, Users } from 'lucide-react';
import { SITE, SITE_URL } from '@/lib/constants';
import { BB_ROOT, getHoopsGame, hoopsMatchup, hoopsScore, seasonLabel } from '@/lib/basketball';
import AttendanceCardLive from '@/components/attendance/attendance-card-live';
import { attendanceCount } from '@/lib/attendance';

/* Cached for a day — see outputs/retune_ttl.mjs and lib/static-params.ts.
   Edits through the admin UI call revalidatePath and appear at once. */
export const revalidate = 86400;

export async function generateMetadata({
  params,
}: { params: { slug: string } }): Promise<Metadata> {
  const data = await getHoopsGame(params.slug);
  if (!data) return { title: 'Not found' };

  const { game: g } = data;
  const score = hoopsScore(g);
  const label = seasonLabel(g.season);

  /* Search-phrased. People type "michigan uconn 2026 score". */
  const title = `Michigan vs. ${g.opponent}, ${label}${score ? `: ${score}` : ''}`;
  const description = [
    `Michigan ${hoopsMatchup(g)} in ${label}.`,
    g.is_exhibition ? 'Preseason exhibition — not counted in the record.' : null,
    score ? `Final: ${score}.` : null,
    g.venue,
    g.headline,
  ].filter(Boolean).join(' ');

  return {
    title,
    description,
    alternates: { canonical: `${BB_ROOT}/results/${g.slug}` },
    openGraph: {
      title, description,
      url: `${SITE_URL}${BB_ROOT}/results/${g.slug}`, type: 'article',
    },
  };
}

export default async function BasketballGamePage({
  params,
}: { params: { slug: string } }) {
  const data = await getHoopsGame(params.slug);
  if (!data) notFound();

  const { game: g, previous, next } = data;

  /* Cross-links, basketball dictionary — see lib/crosslink.ts. */
  const body = await linkify(g.summary_html, {
    sport: 'basketball',
    year: g.season,
    selfHref: `/history/basketball/results/${g.slug}`,
  });
  const score = hoopsScore(g);
  const label = seasonLabel(g.season);

  /* Only the public tally. The viewer's own entry is fetched by
     AttendanceCardLive, so this page stays cacheable. */
  const fans = await attendanceCount('basketball', g.slug);
  const dateLabel = g.game_date
    ? new Date(`${g.game_date}T12:00:00`).toLocaleDateString('en-US', {
        month: 'long', day: 'numeric', year: 'numeric',
      })
    : null;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'SportsEvent',
    name: `Michigan vs. ${g.opponent}, ${label}`,
    startDate: g.game_date ?? `${g.season}-01-01`,
    eventStatus: 'https://schema.org/EventScheduled',
    location: g.venue ? { '@type': 'Place', name: g.venue } : undefined,
    competitor: [
      { '@type': 'SportsTeam', name: 'Michigan Wolverines' },
      { '@type': 'SportsTeam', name: g.opponent },
    ],
    url: `${SITE_URL}${BB_ROOT}/results/${g.slug}`,
    publisher: { '@type': 'Organization', name: SITE.name, url: SITE_URL },
  };

  const breadcrumbs = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'History', item: `${SITE_URL}/history` },
      { '@type': 'ListItem', position: 2, name: 'Basketball', item: `${SITE_URL}${BB_ROOT}` },
      { '@type': 'ListItem', position: 3, name: 'Every Game', item: `${SITE_URL}${BB_ROOT}/results` },
      { '@type': 'ListItem', position: 4, name: `${label} vs. ${g.opponent}` },
    ],
  };

  /* The navy header needs its own pair: a green dark enough to read on white
     is unreadable on #00274D. Both live in globals.css. */
  const tone =
    g.result === 'W' ? 'win-dark' : g.result === 'L' ? 'loss-dark' : 'tie-dark';

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbs) }} />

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

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={`${BB_ROOT}/seasons/${g.season}`}
              className="chip bg-maize text-navy-700 font-mono transition hover:bg-maize-400"
            >
              {label}
            </Link>
            {g.michigan_rank && <span className="chip bg-white/15">Michigan No. {g.michigan_rank}</span>}
            {g.stage && <span className="chip bg-white/15">{g.stage}</span>}
            {g.is_exhibition && (
              <span className="chip bg-amber-400/20 text-amber-200">Exhibition &mdash; not counted</span>
            )}
          </div>

          <h1 className="mt-3 max-w-3xl font-display text-[34px] font-bold leading-[1.08] tracking-tight sm:text-[44px]">
            Michigan {hoopsMatchup(g)}
          </h1>

          {g.headline && (
            <p className="mt-3 max-w-2xl text-[18px] leading-relaxed text-slate-300">{g.headline}</p>
          )}

          <div className="mt-8 flex flex-wrap items-end gap-8 border-t border-white/15 pt-6">
            {score && (
              <div>
                <p className={`font-display text-[38px] font-bold leading-none ${tone}`}>{score}</p>
                <p className="mt-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                  Final
                </p>
              </div>
            )}
            {g.game_date && (
              <Fact
                label="Date"
                value={new Date(`${g.game_date}T12:00:00`).toLocaleDateString('en-US', {
                  month: 'long', day: 'numeric', year: 'numeric',
                })}
              />
            )}
            {g.venue && <Fact label="Venue" value={g.venue} />}
            {g.coach && <Fact label="Coach" value={g.coach} />}
            {g.attendance && <Fact label="Attendance" value={g.attendance.toLocaleString()} icon />}
          </div>
        </div>
        <div className="absolute bottom-0 h-1.5 w-full bg-maize" />
      </section>

      <section className="container-page max-w-3xl py-12">
        {g.is_exhibition && (
          <div className="card-raised mb-8 border-amber-300/60 bg-amber-50/70 p-5">
            <p className="text-[14.5px] leading-relaxed text-navy-700">
              This was a preseason exhibition. It is recorded here because it was played and
              written about, but it does not appear in Michigan&rsquo;s record, in any season
              statistic, or in any streak on this site.
            </p>
          </div>
        )}

        {g.summary_html ? (
          <div className="prose-mich" dangerouslySetInnerHTML={{ __html: body }} />
        ) : (
          <p className="text-[15px] text-slate-500">A full account of this game is on the way.</p>
        )}

        <p className="mt-8 text-[13px] text-slate-500">
          See every meeting in this series:{' '}
          <Link
            href={`${BB_ROOT}/results/vs/${g.opponent_slug}`}
            className="font-bold text-navy-500 hover:underline"
          >
            Michigan vs. {g.opponent}
          </Link>
        </p>
      </section>

      <AttendanceCardLive
        sport="basketball"
        gameSlug={g.slug}
        path={`${BB_ROOT}/results/${g.slug}`}
        fans={fans}
        matchup={`Michigan ${hoopsMatchup(g)}`}
        dateLabel={dateLabel}
        venue={g.venue}
      />

      {(previous || next) && (
        <section className="border-t border-[var(--line)] bg-slate-50/60">
          <div className="container-page grid gap-3 py-10 sm:grid-cols-2">
            {previous ? (
              <Link
                href={`${BB_ROOT}/results/${previous.slug}`}
                className="card-raised group flex items-center gap-3 p-5"
              >
                <ArrowLeft size={16} className="shrink-0 text-slate-300 transition group-hover:text-navy" />
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                    Previous game
                  </p>
                  <p className="font-display text-[15px] font-bold text-navy">{previous.opponent}</p>
                </div>
              </Link>
            ) : <div />}

            {next && (
              <Link
                href={`${BB_ROOT}/results/${next.slug}`}
                className="card-raised group flex items-center gap-3 p-5 text-right sm:justify-end"
              >
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                    Next game
                  </p>
                  <p className="font-display text-[15px] font-bold text-navy">{next.opponent}</p>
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

function Fact({ label, value, icon }: { label: string; value: string; icon?: boolean }) {
  return (
    <div>
      <p className="flex items-center gap-1.5 font-display text-[17px] font-bold leading-snug text-white">
        {icon && <Users size={14} className="text-maize" />}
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
  const { games } = await getAllResultPaths('basketball');
  return cap(newestFirst(games)).map((g) => ({ slug: g.slug }));
}
