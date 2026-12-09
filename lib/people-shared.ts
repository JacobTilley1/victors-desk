import type { HistoryPerson, PersonKind } from '@/lib/database.types';

/**
 * The parts of the people directories with no database in them.
 *
 * Separate from lib/people.ts so a 'use client' component can import them:
 * that file reaches a Supabase client, and anything a client component
 * imports goes into the browser bundle. scripts/check-client-imports.mjs
 * enforces this; it exists because exactly that mistake once failed a
 * deploy.
 */

export const PEOPLE_DIRECTORIES: Record<PersonKind, {
  root: string;
  title: string;
  /** what one of them is called, for counts and empty states */
  noun: string;
  nounPlural: string;
  /** the label above the number each person is ranked by */
  metricLabel: string;
  /** the short form on a card badge */
  metricShort: string;
  /**
   * The fact whose stated value should be shown in place of the number,
   * where a directory's source distinguishes "not established" from zero.
   * Running-back totals do; selection counts and start counts don't.
   */
  metricFact?: string;
  /** what the search box searches */
  searchHint: string;
}> = {
  'all-american': {
    root: '/history/all-americans',
    title: 'All-Americans',
    noun: 'All-American',
    nounPlural: 'All-Americans',
    metricLabel: 'first-team seasons',
    metricShort: 'first team',
    searchHint: 'Search a name, a position, a year…',
  },
  quarterback: {
    root: '/history/quarterbacks',
    title: 'Starting quarterbacks',
    noun: 'quarterback',
    nounPlural: 'quarterbacks',
    metricLabel: 'documented starts',
    metricShort: 'starts',
    searchHint: 'Search a name, a season, a coach…',
  },
  'running-back': {
    root: '/history/running-backs',
    title: 'Running backs',
    noun: 'running back',
    nounPlural: 'running backs',
    metricLabel: 'career rushing yards',
    metricShort: 'rush yds',
    metricFact: 'Rushing yards',
    searchHint: 'Search a name, a position, a year…',
  },
  'defensive-back': {
    root: '/history/defensive-backs',
    title: 'Defensive backs',
    noun: 'defensive back',
    nounPlural: 'defensive backs',
    metricLabel: 'career interceptions',
    metricShort: 'int',
    /* Only 66 of the 140 have an established interception total, and this
       archive is explicit that a dash is not a zero. */
    metricFact: 'Interceptions',
    searchHint: 'Search a name, a position, a year…',
  },
  'offensive-lineman': {
    root: '/history/offensive-linemen',
    title: 'Offensive linemen',
    noun: 'offensive lineman',
    nounPlural: 'offensive linemen',
    metricLabel: 'documented starts',
    metricShort: 'starts',
    metricFact: 'Documented OL starts',
    searchHint: 'Search a name, a position, a year…',
  },
};

export const directoryOf = (kind: PersonKind) => PEOPLE_DIRECTORIES[kind];

export const personHref = (kind: PersonKind, slug: string) =>
  `${PEOPLE_DIRECTORIES[kind].root}/${slug}`;

/** "1903-1904", "1964", or nothing at all. */
export function yearsLabel(first: number | null, last: number | null) {
  if (first === null) return null;
  if (last === null || last === first) return String(first);
  return `${first}–${last}`;
}

/**
 * The number on a person's badge, as the source states it.
 *
 * The running-back archive draws a distinction the `metric` column cannot
 * carry on its own: nineteen men have no established career rushing total,
 * four are confirmed at exactly zero, and one finished at −2. All five of
 * those read 0 in the column. So where a directory names a `metricFact`,
 * that fact's own wording wins, and only a genuinely unknown figure gets a
 * dash. Guessing zero for "not established" would be the archive saying
 * something the source refuses to.
 */
export function metricDisplay(person: HistoryPerson, kind: PersonKind): string {
  const dir = PEOPLE_DIRECTORIES[kind];
  if (dir.metricFact) {
    const stated = person.facts.find((f) => f.label === dir.metricFact)?.value?.trim();
    if (!stated || /^not established$/i.test(stated)) return '—';
    return stated;
  }
  return person.metric > 0 ? String(person.metric) : '—';
}
