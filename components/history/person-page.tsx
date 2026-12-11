import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, Star } from 'lucide-react';
import { getPerson } from '@/lib/people';
import { directoryOf, metricDisplay, personHref, yearsLabel } from '@/lib/people-shared';
import { linkify, seasonYears, windowYear } from '@/lib/crosslink';
import { SITE, SITE_URL } from '@/lib/constants';
import type { PersonKind } from '@/lib/database.types';

/** What a page is titled, per directory, phrased the way people search. */
const TITLE_SUFFIX: Record<PersonKind, string> = {
  'all-american': 'Football All-American',
  quarterback: 'Starting Quarterback',
  'running-back': 'Running Back',
  'defensive-back': 'Defensive Back',
  'offensive-lineman': 'Offensive Lineman',
};

/** What the star on a person's header means, per directory. */
const HIGHLIGHT_LABEL: Record<PersonKind, string> = {
  'all-american': 'Unanimous selection',
  quarterback: 'Multi-year starter',
  'running-back': 'Two thousand career yards',
  'defensive-back': 'Ten career interceptions',
  'offensive-lineman': 'Forty documented starts',
};

/**
 * One person's page, shared by every directory.
 *
 * The header prints the name, the years, the one number the directory
 * ranks by and the rest of the archive's "at a glance" rows; the body is
 * the write-up with that table removed, so nothing is said twice. Where a
 * directory has no write-up for someone the page says so plainly rather
 * than showing an empty column.
 */
export default async function PersonPage({
  kind, slug,
}: { kind: PersonKind; slug: string }) {
  const data = await getPerson(kind, slug);
  if (!data) notFound();

  const { person: p, earlier, later, alsoIn } = data;
  const dir = directoryOf(kind);
  const years = yearsLabel(p.first_year, p.last_year);
  const metric = metricDisplay(p, kind);

  /*
   * Cross-links, keyed on his last Michigan year so the era rules resolve
   * names to his contemporaries rather than to a later man of the same name.
   */
  const body = await linkify(p.summary_html, {
    year: windowYear(p.first_year, p.last_year),
    selfHref: personHref(kind, p.slug),
    selfName: p.name,
  });

  /*
   * Every season between his first and last listed year that has a page.
   * Capped at twelve: a four-year career is four links, and a span like
   * 1901-1904 is four more, but a mis-entered year pair must not print a
   * hundred.
   */
  const available = await seasonYears();
  const seasonLinks: number[] = [];
  if (p.first_year !== null) {
    const last = p.last_year ?? p.first_year;
    for (let y = p.first_year; y <= last && seasonLinks.length < 12; y += 1) {
      if (available.has(y)) seasonLinks.push(y);
    }
  }

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: p.name,
    description: p.dek ?? undefined,
    affiliation: { '@type': 'SportsTeam', name: 'Michigan Wolverines football' },
    url: `${SITE_URL}${personHref(kind, p.slug)}`,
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
              <li>
                <Link href="/history/football" className="transition hover:text-maize">Football</Link>
              </li>
              <li aria-hidden className="text-slate-500">/</li>
              <li>
                <Link href={dir.root} className="flex items-center gap-1 transition hover:text-maize">
                  <ArrowLeft size={13} /> {dir.title}
                </Link>
              </li>
            </ol>
          </nav>

          <div className="flex flex-wrap items-center gap-2">
            {years && <span className="chip bg-maize text-navy-700 font-mono">{years}</span>}
            {p.position && <span className="chip bg-white/15">{p.position}</span>}
            {p.is_highlight && (
              <span className="chip bg-maize-400/20 text-maize">
                <Star size={11} />
                {HIGHLIGHT_LABEL[kind]}
              </span>
            )}
          </div>

          <h1 className="mt-3 max-w-3xl font-display text-[36px] font-bold leading-[1.06] tracking-tight sm:text-[46px]">
            {p.name}
          </h1>

          {p.dek && (
            <p className="mt-3 max-w-2xl text-[17px] leading-relaxed text-slate-300">{p.dek}</p>
          )}

          {metric !== '—' && (
            <div className="mt-8 border-t border-white/15 pt-6">
              <p className="font-display text-[34px] font-bold leading-none text-maize">
                {metric}
              </p>
              <p className="mt-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                {p.metric_label ?? dir.metricLabel}
              </p>
            </div>
          )}
        </div>
        <div className="absolute bottom-0 h-1.5 w-full bg-maize" />
      </section>

      {/* The archive's own "at a glance" rows. */}
      {p.facts.length > 0 && (
        <section className="border-b border-[var(--line)] bg-maize-50/40">
          <div className="container-page max-w-4xl py-7">
            <dl className="grid gap-x-8 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
              {p.facts.map((f) => (
                <div key={f.label}>
                  <dt className="text-[10.5px] font-bold uppercase tracking-[0.13em] text-maize-700">
                    {f.label}
                  </dt>
                  <dd className="mt-1 font-display text-[16px] font-bold leading-snug text-navy">
                    {f.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      )}

      {/*
        The same man elsewhere in the archive, and his Michigan seasons.

        Both are links a page cannot make for itself from its prose: a page
        does not link its own subject's name, so Willie Heston's running-back
        page had no way to reach his All-America page without this.

        Derived from the years already stored on the row, not from the prose,
        which is what makes it reliable: a page whose write-up names nobody —
        and sixteen of the running backs name nobody — would otherwise be a
        dead end with no way back into the archive. Only years that actually
        have a season page are shown, so none of these can 404.
      */}
      {(seasonLinks.length > 0 || alsoIn.length > 0) && (
        <section className="border-b border-[var(--line)]">
          <div className="container-page max-w-4xl space-y-3 py-5">
            {alsoIn.length > 0 && (
              <p className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1.5">
                <span className="text-[10.5px] font-bold uppercase tracking-[0.13em] text-slate-400">
                  Also in this archive
                </span>
                {alsoIn.map((o) => (
                  <Link
                    key={`${o.kind}-${o.slug}`}
                    href={personHref(o.kind, o.slug)}
                    className="text-[13.5px] font-semibold text-navy-500 underline decoration-maize decoration-1 underline-offset-2 transition hover:text-navy hover:decoration-2"
                  >
                    {directoryOf(o.kind).title}
                  </Link>
                ))}
              </p>
            )}
            {seasonLinks.length > 0 && (
            <p className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1.5">
              <span className="text-[10.5px] font-bold uppercase tracking-[0.13em] text-slate-400">
                Michigan seasons
              </span>
              {seasonLinks.map((y) => (
                <Link
                  key={y}
                  href={`/history/seasons/${y}`}
                  className="font-mono text-[13.5px] font-semibold text-navy-500 underline decoration-maize decoration-1 underline-offset-2 transition hover:text-navy hover:decoration-2"
                >
                  {y}
                </Link>
              ))}
            </p>
            )}
          </div>
        </section>
      )}

      <section className="container-page max-w-3xl py-12">
        {p.summary_html ? (
          <div className="prose-mich" dangerouslySetInnerHTML={{ __html: body }} />
        ) : (
          <p className="text-[15px] text-slate-500">
            A fuller account of {p.name} is on the way. The figures above come from
            the archive&rsquo;s register.
          </p>
        )}

        <p className="mt-8 text-[13px] text-slate-500">
          Back to{' '}
          <Link href={dir.root} className="font-bold text-navy-500 hover:underline">
            every Michigan {dir.noun}
          </Link>
          .
        </p>
      </section>

      {(earlier || later) && (
        <section className="border-t border-[var(--line)] bg-slate-50/60">
          <div className="container-page grid gap-3 py-10 sm:grid-cols-2">
            {earlier ? (
              <Link
                href={personHref(kind, earlier.slug)}
                className="card-raised group flex items-center gap-3 p-5"
              >
                <ArrowLeft size={16} className="shrink-0 text-slate-300 transition group-hover:text-navy" />
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                    Before him
                  </p>
                  <p className="font-display text-[15px] font-bold text-navy">
                    {earlier.name}
                    {earlier.first_year ? ` · ${earlier.first_year}` : ''}
                  </p>
                </div>
              </Link>
            ) : <div />}

            {later && (
              <Link
                href={personHref(kind, later.slug)}
                className="card-raised group flex items-center gap-3 p-5 text-right sm:justify-end"
              >
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                    After him
                  </p>
                  <p className="font-display text-[15px] font-bold text-navy">
                    {later.name}
                    {later.first_year ? ` · ${later.first_year}` : ''}
                  </p>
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

/** Shared metadata builder, so both routes describe a person the same way. */
export async function personMetadata(kind: PersonKind, slug: string) {
  const data = await getPerson(kind, slug);
  if (!data) return { title: 'Not found' };

  const { person: p } = data;
  const dir = directoryOf(kind);
  const years = yearsLabel(p.first_year, p.last_year);

  /*
   * Search-phrased: people type "willie heston michigan all american".
   *
   * The years are in the title rather than only the description. These pages
   * compete with Wikipedia and with each other for a name, and the span is
   * what distinguishes one Harbaugh entry from the next in a result list —
   * it is also the detail that makes a historical figure worth a click.
   */
  const metric = metricDisplay(p, kind);
  const title = `${p.name} — Michigan ${TITLE_SUFFIX[kind]}${years ? ` (${years})` : ''}`;
  const description = [
    p.dek,
    years ? `Michigan ${years}.` : null,
    metric !== '—' ? `${metric} ${p.metric_label ?? dir.metricLabel}.` : null,
  ].filter(Boolean).join(' ');

  return {
    title,
    description,
    alternates: { canonical: personHref(kind, p.slug) },
    openGraph: {
      title,
      description,
      url: `${SITE_URL}${personHref(kind, p.slug)}`,
      type: 'profile' as const,
    },
  };
}
