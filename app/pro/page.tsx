import Link from 'next/link';
import AdminOnly from '@/components/admin-only';
import type { Metadata } from 'next';
import { ArrowRight, PenLine } from 'lucide-react';

/* Regenerate at most once a minute — see the note in app/blog/page.tsx. */
/* Cached for an hour — see outputs/retune_ttl.mjs and lib/static-params.ts.
   Edits through the admin UI call revalidatePath and appear at once. */
export const revalidate = 3600;

import { getProArticles, getProPlayers, getProSettings, standing } from '@/lib/pro';
import { SITE, SITE_URL } from '@/lib/constants';
import type { ProPlayer } from '@/lib/database.types';

const TITLE = 'Pro Blue — Wolverines in the NFL and NBA';
const DESCRIPTION =
  'Every former Michigan Wolverine playing in the NFL and NBA — where they went, what they did in Ann Arbor, and how they got drafted.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/pro' },
  openGraph: {
    title: TITLE,
    description: 'Former Michigan Wolverines in the NFL and NBA.',
    url: `${SITE_URL}/pro`,
    type: 'website',
  },
};

/*
 * No getProfile() in here. The admin "Edit" link is drawn by <AdminOnly>,
 * which checks in the browser, so this route stays statically renderable and
 * the edge can serve it. See app/api/me/route.ts.
 */
export default async function ProHub() {
  const [players, articles, settings] = await Promise.all([
    getProPlayers(),
    getProArticles(4),
    getProSettings(),
  ]);

  const of = (league: 'nfl' | 'nba') => players.filter((p) => p.league === league);
  const onRoster = (list: ProPlayer[]) => list.filter((p) => standing(p) !== 'free-agent').length;

  const nfl = of('nfl');
  const nba = of('nba');

  const sports = [
    {
      href: '/pro/nfl',
      kicker: 'Sundays',
      title: 'Football',
      league: 'NFL',
      blurb:
        'Every former Wolverine on an NFL roster, practice squad or injured reserve — what they did in Ann Arbor, and how they got there.',
      stats: [
        /* The hand-typed figure is reality; the profile count is this site.
           Labelled apart on purpose — see the note in lib/pro.ts. */
        { value: settings?.nfl_active ?? onRoster(nfl), label: 'in the NFL' },
        { value: onRoster(nfl), label: 'on a roster here' },
        { value: nfl.length, label: 'profiles' },
      ],
      art: <FootballArt />,
    },
    {
      href: '/pro/nba',
      kicker: 'The hardwood',
      title: 'Basketball',
      league: 'NBA',
      blurb:
        'Every former Wolverine on an NBA roster or two-way contract — what they did in Ann Arbor, and how they got there.',
      stats: [
        { value: settings?.nba_active ?? onRoster(nba), label: 'in the NBA' },
        { value: onRoster(nba), label: 'on a roster here' },
        { value: nba.length, label: 'profiles' },
      ],
      art: <BasketballArt />,
    },
  ];

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: TITLE,
    url: `${SITE_URL}/pro`,
    description: DESCRIPTION,
    publisher: { '@type': 'Organization', name: SITE.name, url: SITE_URL },
    hasPart: sports.map((s) => ({
      '@type': 'WebPage',
      name: `Wolverines in the ${s.league}`,
      url: `${SITE_URL}${s.href}`,
    })),
  };

  const breadcrumbs = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: 'Pro Blue' },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbs) }} />

      <section className="relative overflow-hidden bg-navy py-16 text-white sm:py-20">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_20%_-10%,rgba(255,203,5,0.26),transparent_58%)]" />
        <div className="field-grain absolute inset-0 opacity-70" />
        <div className="absolute -right-20 top-10 h-72 w-72 rounded-full bg-maize/10 blur-3xl" />

        <div className="container-page relative">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-maize">
                Once a Wolverine
              </p>
              <h1 className="mt-3 max-w-3xl font-display text-[38px] font-bold leading-[1.06] tracking-tight sm:text-[52px]">
                Pro Blue
              </h1>
            </div>
            <AdminOnly>
              <Link href="/pro/manage" className="btn-primary btn-sm">
                <PenLine size={14} /> Manage
              </Link></AdminOnly>
          </div>

          <p className="mt-5 max-w-2xl text-[17px] leading-relaxed text-slate-300">
            Michigan doesn&rsquo;t stop mattering when they leave Ann Arbor. Every former
            Wolverine on an NFL or NBA roster, what they did here, and how they got there.
            Pick a sport.
          </p>

          {settings?.figures_note && (
            <p className="mt-5 max-w-2xl text-[12.5px] text-slate-400">{settings.figures_note}</p>
          )}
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
                <span className="absolute bottom-6 right-6 chip bg-maize text-navy-700">
                  {s.league}
                </span>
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
                  See the {s.league} Wolverines
                  <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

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
    </>
  );
}

/*
 * Inline SVG, same reasoning as the history chooser: a few strokes each, they
 * sit on the navy panel at any width, and a raster would be another request.
 */
function FootballArt() {
  return (
    <svg
      viewBox="0 0 400 200"
      aria-hidden
      className="absolute inset-0 h-full w-full"
      preserveAspectRatio="xMaxYMid slice"
    >
      <g stroke="rgba(255,255,255,0.10)" strokeWidth="2">
        {[40, 92, 144, 196, 248, 300, 352].map((x) => (
          <line key={x} x1={x} y1="0" x2={x} y2="200" />
        ))}
      </g>
      <g transform="translate(300 96) rotate(-24)">
        <ellipse rx="62" ry="38" fill="rgba(255,203,5,0.16)" />
        <ellipse rx="62" ry="38" fill="none" stroke="#FFCB05" strokeWidth="3" />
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
      <g fill="none" stroke="rgba(255,255,255,0.10)" strokeWidth="2">
        <circle cx="90" cy="100" r="92" />
        <circle cx="90" cy="100" r="54" />
      </g>
      <g transform="translate(300 100)">
        <circle r="56" fill="rgba(255,203,5,0.16)" />
        <circle r="56" fill="none" stroke="#FFCB05" strokeWidth="3" />
        <path d="M-56 0 H56" stroke="#FFCB05" strokeWidth="3" />
        <path d="M0 -56 V56" stroke="#FFCB05" strokeWidth="3" />
        <path d="M-40 -39 Q0 0 -40 39" stroke="#FFCB05" strokeWidth="3" />
        <path d="M40 -39 Q0 0 40 39" stroke="#FFCB05" strokeWidth="3" />
      </g>
    </svg>
  );
}
