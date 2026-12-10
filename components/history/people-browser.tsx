'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Search, Star, X } from 'lucide-react';
import type { HistoryPerson, PersonKind } from '@/lib/database.types';
import { directoryOf, metricDisplay, personHref, yearsLabel } from '@/lib/people-shared';

/**
 * A people directory: All-Americans, starting quarterbacks.
 *
 * Grouped by era, the way the All-America archive groups itself, with a
 * search box and a chip row over the top. The eras are the point — a
 * reader scrolling "The Schembechler era" is reading an archive, and a flat
 * alphabetical list of 180 names is a spreadsheet — but nobody looking for
 * one man wants to scroll eight decades to find him, so both work at once.
 *
 * Everything is filtered in the browser. 180 rows is nothing, and the whole
 * directory is in the markup either way so a crawler sees every link
 * however the filters are set.
 */

type Group = { era: string; people: HistoryPerson[] };

const factValue = (p: HistoryPerson, startsWith: string) =>
  p.facts.find((f) => f.label.startsWith(startsWith))?.value ?? '';
const hasValue = (v: string) => v.trim() !== '' && v.trim() !== '\u2014';

/*
 * The chips, per directory.
 *
 * Defined here rather than passed in: a filter is a function, and a server
 * component cannot hand a function to a client one — the props have to
 * serialise.
 */
const FILTERS: Record<PersonKind, { id: string; label: string; test: (p: HistoryPerson) => boolean }[]> = {
  'all-american': [
    { id: 'unanimous', label: 'Unanimous', test: (p) => p.is_highlight },
    {
      id: 'consensus',
      label: 'Consensus',
      test: (p) => hasValue(factValue(p, 'Consensus years')),
    },
    { id: 'multiple', label: 'Multiple years', test: (p) => p.metric > 1 },
    { id: 'first-team', label: 'First team', test: (p) => p.metric > 0 },
  ],
  quarterback: [
    { id: 'regular', label: 'Twenty or more starts', test: (p) => p.metric >= 20 },
    { id: 'documented', label: 'Documented starts', test: (p) => p.metric > 0 },
    { id: 'modern', label: 'Since 1969', test: (p) => (p.first_year ?? 0) >= 1969 },
  ],
  /*
   * The running-back chips are yardage bands, which is how anyone actually
   * reads this directory. "Thousand-yard career" is the line the source's
   * own write-ups keep returning to.
   */
  'running-back': [
    { id: 'two-thousand', label: 'Two thousand yards', test: (p) => p.metric >= 2000 },
    { id: 'thousand', label: 'Thousand-yard career', test: (p) => p.metric >= 1000 },
    { id: 'halfbacks', label: 'Halfbacks', test: (p) => (p.position ?? '').includes('HB') },
    { id: 'fullbacks', label: 'Fullbacks', test: (p) => (p.position ?? '').includes('FB') },
  ],
  /* Interceptions first, then the two jobs in the secondary. The position
     field here is a slash list ("CB/PR", "HB/DB"), so a substring test is
     what matches a man who played more than one. */
  'defensive-back': [
    { id: 'ten', label: 'Ten interceptions', test: (p) => p.metric >= 10 },
    { id: 'picks', label: 'Picked off a pass', test: (p) => p.metric >= 1 },
    { id: 'corners', label: 'Cornerbacks', test: (p) => /\bCB\b/.test(p.position ?? '') },
    { id: 'safeties', label: 'Safeties', test: (p) => /\bS\b|Safety/.test(p.position ?? '') },
  ],
  'offensive-lineman': [
    { id: 'forty', label: 'Forty documented starts', test: (p) => p.metric >= 40 },
    { id: 'twenty', label: 'Twenty or more', test: (p) => p.metric >= 20 },
    { id: 'centers', label: 'Centers', test: (p) => /\bC\b/.test(p.position ?? '') },
    { id: 'tackles', label: 'Tackles', test: (p) => /\bT\b|Tackle/.test(p.position ?? '') },
  ],
};

export default function PeopleBrowser({
  kind, people,
}: {
  kind: PersonKind;
  people: HistoryPerson[];
}) {
  const filters = FILTERS[kind];
  const dir = directoryOf(kind);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState<string>('all');

  const rows = useMemo(
    () =>
      people.map((p) => ({
        p,
        haystack: [
          p.name, p.position, p.dek, p.era,
          p.first_year, p.last_year,
          ...p.facts.map((f) => `${f.label} ${f.value}`),
        ].filter(Boolean).join(' ').toLowerCase(),
      })),
    [people],
  );

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: people.length };
    for (const f of filters ?? []) c[f.id] = people.filter(f.test).length;
    return c;
  }, [people, filters]);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    const test = filters?.find((f) => f.id === active)?.test;
    return new Set(
      rows
        .filter((r) => (!test || test(r.p)) && (!q || r.haystack.includes(q)))
        .map((r) => r.p.id),
    );
  }, [rows, query, active, filters]);

  /* Eras in the order the directory already sorts them. */
  const groups = useMemo(() => {
    const out: Group[] = [];
    for (const p of people) {
      const era = p.era ?? 'Elsewhere';
      const last = out[out.length - 1];
      if (last && last.era === era) last.people.push(p);
      else out.push({ era, people: [p] });
    }
    return out;
  }, [people]);

  const filtered = query.trim() !== '' || active !== 'all';

  return (
    <>
      <div className="sticky top-[68px] z-30 border-b border-[var(--line)] bg-white/92 backdrop-blur">
        <div className="container-page py-3.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <label className="relative min-w-[220px] flex-1">
              <Search
                size={15}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={dir.searchHint}
                aria-label={`Search ${dir.nounPlural}`}
                className="input !py-2 pl-10 pr-9 text-[14px]"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-navy"
                >
                  <X size={15} />
                </button>
              )}
            </label>

            {filters && filters.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                <Chip on={active === 'all'} onClick={() => setActive('all')}>
                  All <Count n={counts.all} />
                </Chip>
                {filters.map((f) => (
                  <Chip key={f.id} on={active === f.id} onClick={() => setActive(f.id)}>
                    {f.label} <Count n={counts[f.id] ?? 0} />
                  </Chip>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <section className="container-page py-10">
        <p className="mb-6 text-[13px] font-semibold text-slate-500" aria-live="polite">
          {shown.size} {shown.size === 1 ? dir.noun : dir.nounPlural}
          {filtered && (
            <>
              {' '}of {people.length}
              <button
                type="button"
                onClick={() => { setQuery(''); setActive('all'); }}
                className="ml-3 font-bold text-navy-500 underline-offset-2 hover:underline"
              >
                Clear
              </button>
            </>
          )}
        </p>

        {shown.size === 0 && (
          <div className="card-raised px-6 py-14 text-center">
            <h2 className="font-display text-[19px] font-bold text-navy">No one matches that</h2>
            <p className="mx-auto mt-2 max-w-sm text-[14px] leading-relaxed text-slate-500">
              Try a surname, a position, or a year.
            </p>
          </div>
        )}

        {groups.map((g) => {
          const visible = g.people.filter((p) => shown.has(p.id));
          if (visible.length === 0) return null;
          return (
            <div key={g.era} className="mb-11">
              <div className="mb-4 flex flex-wrap items-baseline gap-3">
                <h2 className="font-display text-[22px] font-bold text-navy">{g.era}</h2>
                <span className="h-px flex-1 bg-[var(--line)]" />
                <span className="text-[12px] font-semibold text-slate-400">
                  {visible.length}
                </span>
              </div>

              <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {visible.map((p) => (
                  <li key={p.id}>
                    <PersonCard kind={kind} person={p} />
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </section>
    </>
  );
}

function PersonCard({ kind, person: p }: { kind: PersonKind; person: HistoryPerson }) {
  const dir = directoryOf(kind);
  const years = yearsLabel(p.first_year, p.last_year);
  const metric = metricDisplay(p, kind);

  return (
    /*
     * prefetch is off deliberately. Next prefetches every <Link> that scrolls
     * into view, and a directory page renders up to 189 of these — so
     * scrolling one used to pull that many RSC payloads from the origin. The
     * href is unchanged, so crawling and clicking are unaffected; only
     * speculative fetching stops.
     */
    <Link
      prefetch={false}
      href={personHref(kind, p.slug)}
      className={`card-raised group flex h-full items-start gap-4 p-4 ${
        p.is_highlight ? 'card-raised-featured' : ''
      }`}
    >
      {/* The number this directory ranks by, given the weight it deserves. */}
      <span className="flex h-[54px] w-[58px] shrink-0 flex-col items-center justify-center rounded-xl bg-navy px-1">
        <span
          className={`font-display font-bold leading-none text-maize ${
            metric.length > 4 ? 'text-[15px]' : metric.length > 3 ? 'text-[17px]' : 'text-[20px]'
          }`}
        >
          {metric}
        </span>
        <span className="mt-0.5 text-[8px] font-bold uppercase tracking-[0.1em] text-slate-400">
          {dir.metricShort}
        </span>
      </span>

      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-1.5">
          {years && (
            <span className="font-mono text-[12px] text-slate-400">{years}</span>
          )}
          {p.position && (
            <span className="chip bg-slate-100 px-2 py-0.5 text-[10px] text-slate-600">
              {p.position}
            </span>
          )}
          {p.is_highlight && <Star size={12} className="ml-auto shrink-0 text-maize-600" />}
        </span>

        <span className="mt-1 block truncate font-display text-[16.5px] font-bold leading-snug text-navy transition group-hover:text-navy-500">
          {p.name}
        </span>

        {p.dek && (
          <span className="mt-0.5 block truncate text-[12.5px] text-slate-500">{p.dek}</span>
        )}
        <span className="sr-only">{dir.metricLabel}</span>
      </span>
    </Link>
  );
}

function Count({ n }: { n: number }) {
  return <span className="ml-1 font-normal opacity-55">{n}</span>;
}

function Chip({
  children, on, onClick,
}: { children: React.ReactNode; on: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      className={`chip shrink-0 border text-[12px] transition ${
        on
          ? 'border-maize bg-maize text-navy-700'
          : 'border-[var(--line)] bg-white text-navy-700 hover:border-maize hover:bg-maize-50'
      }`}
    >
      {children}
    </button>
  );
}
