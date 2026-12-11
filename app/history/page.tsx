import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowRight } from 'lucide-react';

/* Regenerate at most once a minute — see the note in app/blog/page.tsx. */
/* Cached for an hour — see outputs/retune_ttl.mjs and lib/static-params.ts.
   Edits through the admin UI call revalidatePath and appear at once. */
export const revalidate = 3600;

import { getGames } from '@/lib/results';
import { getCoaches } from '@/lib/coaches';
import { getHistoryPage } from '@/lib/history';
import { getHoopsCoaches, getHoopsGames, getHoopsSeasons } from '@/lib/basketball';
import { SITE, SITE_URL } from '@/lib/constants';

const TITLE = 'Michigan Sports History';
const DESCRIPTION =
  'A reference archive of Michigan athletics — every football season and rivalry, every basketball season and game, and every head coach of both.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/history' },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: `${SITE_URL}/history`,
    type: 'website',
  },
};

export default async function HistoryHub() {
  /*
   * The counts are the point of this page: a chooser with nothing but two
   * words on it tells a reader less than the shape of what is behind each
   * door. Six cheap, cached queries.
   */
  const [fbSeasons, fbGames, fbCoaches, bbSeasons, bbGames, bbCoaches] = await Promise.all([
    getHistoryPage('seasons'),
    getGames(),
    getCoaches(),
    getHoopsSeasons(),
    getHoopsGames(),
    getHoopsCoaches(),
  ]);

  const sports = [
    {
      href: '/history/football',
      kicker: 'The gridiron',
      title: 'Football',
      blurb:
        'Every season on record, the full history of The Game and the Paul Bunyan Trophy, a game-by-game log and every head coach since 1879.',
      stats: [
        { value: fbSeasons?.entries.length ?? 0, label: 'seasons' },
        { value: fbGames.length, label: 'games logged' },
        { value: fbCoaches.length, label: 'head coaches' },
      ],
      art: <FootballArt />,
    },
    {
      href: '/history/basketball',
      kicker: 'The hardwood',
      title: 'Basketball',
      blurb:
        'Season by season through the program, a game log that keeps its preseason exhibitions marked and uncounted, and every head coach.',
      stats: [
        { value: bbSeasons.entries.length, label: 'seasons' },
        { value: bbGames.length, label: 'games logged' },
        { value: bbCoaches.length, label: 'head coaches' },
      ],
      art: <BasketballArt />,
    },
  ];

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: TITLE,
    url: `${SITE_URL}/history`,
    description: DESCRIPTION,
    isPartOf: { '@type': 'WebSite', name: SITE.name, url: SITE_URL },
    hasPart: sports.map((s) => ({
      '@type': 'WebPage',
      name: `Michigan ${s.title} History`,
      url: `${SITE_URL}${s.href}`,
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <section className="relative overflow-hidden bg-navy py-16 text-white sm:py-20">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_20%_-10%,rgba(255,203,5,0.26),transparent_58%)]" />
        <div className="field-grain absolute inset-0 opacity-70" />
        <div className="absolute -right-20 top-10 h-72 w-72 rounded-full bg-maize/10 blur-3xl" />

        <div className="container-page relative">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-maize">
            The archive
          </p>
          <h1 className="mt-3 max-w-3xl font-display text-[38px] font-bold leading-[1.06] tracking-tight sm:text-[52px]">
            Michigan,
            <span className="block text-maize">on the record.</span>
          </h1>
          <p className="mt-5 max-w-2xl text-[17px] leading-relaxed text-slate-300">
            Not opinion pieces &mdash; reference. Seasons, games, rivalries and coaches,
            kept current and built to be looked up rather than scrolled past. Pick a sport.
          </p>
        </div>
        <div className="absolute bottom-0 h-1.5 w-full bg-maize" />
      </section>

      <section className="container-page py-14">
        <div className="grid gap-6 lg:grid-cols-2">
          {sports.map((s, i) => (
            <Link
              key={s.href}
              href={s.href}
              className="card-raised group animate-fade-up block overflow-hidden"
              style={{ animationDelay: `${i * 90}ms` }}
            >
              <div className="relative h-40 overflow-hidden bg-navy sm:h-48">
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_120%,rgba(255,203,5,0.3),transparent_60%)]" />
                {s.art}
                <p className="absolute left-6 top-5 text-[11px] font-bold uppercase tracking-[0.2em] text-maize">
                  {s.kicker}
                </p>
                <h2 className="absolute bottom-5 left-6 font-display text-[34px] font-bold leading-none text-white sm:text-[40px]">
                  {s.title}
                </h2>
              </div>

              <div className="p-7">
                <p className="text-[15px] leading-relaxed text-slate-600">{s.blurb}</p>

                <dl className="mt-6 grid grid-cols-3 gap-3 border-t border-[var(--line)] pt-5">
                  {s.stats.map((st) => (
                    <div key={st.label}>
                      <dd className="font-display text-[26px] font-bold leading-none text-navy">
                        {st.value}
                      </dd>
                      <dt className="mt-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400">
                        {st.label}
                      </dt>
                    </div>
                  ))}
                </dl>

                <span className="mt-6 inline-flex items-center gap-1.5 text-[13.5px] font-bold text-navy-500 transition group-hover:text-navy">
                  Open the {s.title.toLowerCase()} archive
                  <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />
                </span>
              </div>
            </Link>
          ))}
        </div>

        <div className="card-raised mt-10 p-7">
          <h3 className="font-display text-[18px] font-bold text-navy">Why this exists</h3>
          <p className="mt-2.5 max-w-3xl text-[15px] leading-relaxed text-slate-600">
            Box scores are easy to find. What&rsquo;s harder is a straight account of what a
            season actually was &mdash; who the team beat, what went wrong, and what it meant
            at the time. That&rsquo;s what these pages are for, and they get added to rather
            than replaced.
          </p>
        </div>
      </section>
    </>
  );
}

/*
 * The two illustrations are inline SVG rather than images: they are a few
 * strokes each, they have to sit on the navy panel at any width, and a PNG
 * would be another request and another thing to keep at two densities.
 */
function FootballArt() {
  return (
    <svg
      viewBox="0 0 400 200"
      aria-hidden
      className="absolute inset-0 h-full w-full"
      preserveAspectRatio="xMaxYMid slice"
    >
      {/* hash marks, as a field would have */}
      <g stroke="rgba(255,255,255,0.10)" strokeWidth="2">
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <line key={i} x1={40 + i * 52} y1="0" x2={40 + i * 52} y2="200" />
        ))}
      </g>
      {/* the ball, nose up, laces toward the title */}
      <g transform="translate(300 96) rotate(-24)">
        <ellipse cx="0" cy="0" rx="62" ry="38" fill="rgba(255,203,5,0.16)" />
        <ellipse cx="0" cy="0" rx="62" ry="38" fill="none" stroke="#FFCB05" strokeWidth="3" />
        <path d="M-44 0 H44" stroke="#FFCB05" strokeWidth="3" />
        <g stroke="#FFCB05" strokeWidth="3">
          {[-18, -6, 6, 18].map((x) => (
            <line key={x} x1={x} y1="-9" x2={x} y2="9" />
          ))}
        </g>
      </g>
    </svg>
  );
}

function BasketballArt() {
  return (
    <svg
      viewBox="0 0 400 200"
      aria-hidden
      className="absolute inset-0 h-full w-full"
      preserveAspectRatio="xMaxYMid slice"
    >
      {/* the top of the key, drawn as it is painted on a floor */}
      <g fill="none" stroke="rgba(255,255,255,0.10)" strokeWidth="2">
        <circle cx="90" cy="100" r="92" />
        <circle cx="90" cy="100" r="54" />
      </g>
      {/* the ball and its seams */}
      <g transform="translate(300 100)">
        <circle r="56" fill="rgba(255,203,5,0.16)" />
        <circle r="56" fill="none" stroke="#FFCB05" strokeWidth="3" />
        <path d="M-56 0 H56" stroke="#FFCB05" strokeWidth="3" fill="none" />
        <path d="M0 -56 V56" stroke="#FFCB05" strokeWidth="3" fill="none" />
        <path d="M-40 -39 Q0 0 -40 39" stroke="#FFCB05" strokeWidth="3" fill="none" />
        <path d="M40 -39 Q0 0 40 39" stroke="#FFCB05" strokeWidth="3" fill="none" />
      </g>
    </svg>
  );
}
