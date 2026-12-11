import { cap } from '@/lib/static-params';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { ArrowLeft, ArrowRight, Trophy } from 'lucide-react';
import { SITE, SITE_URL } from '@/lib/constants';
import { recordLabel, winPct, getAllCoachPaths } from '@/lib/coaches';
import { BB_ROOT, getHoopsCoach, hoopsTenure } from '@/lib/basketball';
import { linkify, windowYear } from '@/lib/crosslink';

/* Cached for a day — see outputs/retune_ttl.mjs and lib/static-params.ts.
   Edits through the admin UI call revalidatePath and appear at once. */
export const revalidate = 86400;

export async function generateMetadata({
  params,
}: { params: { coach: string } }): Promise<Metadata> {
  const data = await getHoopsCoach(params.coach);
  if (!data) return { title: 'Not found' };

  const { coach: c } = data;
  const tenure = hoopsTenure(c.tenure_from, c.tenure_to, c.is_current);
  const rec = recordLabel(c);

  const title = `${c.name}: Michigan Basketball Coaching Record`;
  const description = [
    `${c.name} coached Michigan men's basketball ${tenure}.`,
    rec ? `Record: ${rec}.` : null,
    c.national_titles > 0
      ? `${c.national_titles} national ${c.national_titles === 1 ? 'title' : 'titles'}.`
      : null,
    c.accolades,
  ].filter(Boolean).join(' ');

  return {
    title,
    description,
    alternates: { canonical: `${BB_ROOT}/coaches/${c.slug}` },
    openGraph: {
      title, description,
      url: `${SITE_URL}${BB_ROOT}/coaches/${c.slug}`, type: 'profile',
    },
  };
}

export default async function BasketballCoachPage({
  params,
}: { params: { coach: string } }) {
  const data = await getHoopsCoach(params.coach);
  if (!data) notFound();

  const { coach: c, earlier, later } = data;

  /* Cross-links, basketball dictionary — see lib/crosslink.ts. */
  const body = await linkify(c.summary_html, {
    sport: 'basketball',
    year: windowYear(c.tenure_from, c.tenure_to),
    selfHref: `/history/basketball/coaches/${c.slug}`,
    selfName: c.name,
  });
  const tenure = hoopsTenure(c.tenure_from, c.tenure_to, c.is_current);
  const rec = recordLabel(c);
  const pct = winPct(c);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: c.name,
    jobTitle: 'Head basketball coach',
    affiliation: { '@type': 'SportsTeam', name: 'Michigan Wolverines men’s basketball' },
    url: `${SITE_URL}${BB_ROOT}/coaches/${c.slug}`,
    description: c.era_title ?? undefined,
    publisher: { '@type': 'Organization', name: SITE.name, url: SITE_URL },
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
              <li><Link href={BB_ROOT} className="transition hover:text-maize">Basketball</Link></li>
              <li aria-hidden className="text-slate-500">/</li>
              <li>
                <Link href={`${BB_ROOT}/coaches`} className="flex items-center gap-1 transition hover:text-maize">
                  <ArrowLeft size={13} /> Every coach
                </Link>
              </li>
            </ol>
          </nav>

          <div className="flex flex-wrap items-center gap-2">
            <span className="chip bg-maize text-navy-700 font-mono">{tenure}</span>
            {c.is_current && (
              <span className="chip bg-[var(--win-on-navy)]/20 win-dark">Current</span>
            )}
            {c.nickname && <span className="chip bg-white/15">&ldquo;{c.nickname}&rdquo;</span>}
          </div>

          <h1 className="mt-3 max-w-3xl font-display text-[36px] font-bold leading-[1.06] tracking-tight sm:text-[46px]">
            {c.name}
          </h1>

          {c.era_title && (
            <p className="mt-3 max-w-2xl text-[18px] leading-relaxed text-slate-300">{c.era_title}</p>
          )}

          <div className="mt-8 flex flex-wrap items-end gap-8 border-t border-white/15 pt-6">
            {rec && (
              <div>
                <p className="font-display text-[34px] font-bold leading-none text-maize">{rec}</p>
                <p className="mt-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                  At Michigan{pct ? ` · ${pct}` : ''}
                </p>
              </div>
            )}
            {c.national_titles > 0 && (
              <Fact label="National titles" value={String(c.national_titles)} icon />
            )}
            {c.big_ten_titles > 0 && (
              <Fact label="Big Ten titles" value={String(c.big_ten_titles)} />
            )}
            {c.bowl_record && <Fact label="Postseason" value={c.bowl_record} />}
          </div>
        </div>
        <div className="absolute bottom-0 h-1.5 w-full bg-maize" />
      </section>

      {c.accolades && (
        <section className="border-b border-[var(--line)] bg-maize-50/50">
          <div className="container-page max-w-3xl py-6">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-maize-700">
              Honours
            </p>
            <p className="mt-2 text-[17px] leading-relaxed text-navy-700">{c.accolades}</p>
          </div>
        </section>
      )}

      <section className="container-page max-w-3xl py-12">
        {c.summary_html ? (
          <div className="prose-mich" dangerouslySetInnerHTML={{ __html: body }} />
        ) : (
          <p className="text-[15px] text-slate-500">A fuller account of this tenure is on the way.</p>
        )}

        <p className="mt-8 text-[13px] text-slate-500">
          Every season on his watch is in{' '}
          <Link href={`${BB_ROOT}/seasons`} className="font-bold text-navy-500 hover:underline">
            the season archive
          </Link>
          .
        </p>
      </section>

      {(earlier || later) && (
        <section className="border-t border-[var(--line)] bg-slate-50/60">
          <div className="container-page grid gap-3 py-10 sm:grid-cols-2">
            {earlier ? (
              <Link
                href={`${BB_ROOT}/coaches/${earlier.slug}`}
                className="card-raised group flex items-center gap-3 p-5"
              >
                <ArrowLeft size={16} className="shrink-0 text-slate-300 transition group-hover:text-navy" />
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                    Before him
                  </p>
                  <p className="font-display text-[15px] font-bold text-navy">{earlier.name}</p>
                </div>
              </Link>
            ) : <div />}

            {later && (
              <Link
                href={`${BB_ROOT}/coaches/${later.slug}`}
                className="card-raised group flex items-center gap-3 p-5 text-right sm:justify-end"
              >
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                    After him
                  </p>
                  <p className="font-display text-[15px] font-bold text-navy">{later.name}</p>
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
        {icon && <Trophy size={14} className="text-maize" />}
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
  const coaches = await getAllCoachPaths('basketball');
  return cap(coaches).map((c) => ({ coach: c.slug }));
}
