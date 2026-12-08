import type { PersonKind } from '@/lib/database.types';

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
  /** what the search box searches */
  searchHint: string;
}> = {
  'all-american': {
    root: '/history/all-americans',
    title: 'All-Americans',
    noun: 'All-American',
    nounPlural: 'All-Americans',
    metricLabel: 'first-team seasons',
    searchHint: 'Search a name, a position, a year…',
  },
  quarterback: {
    root: '/history/quarterbacks',
    title: 'Starting quarterbacks',
    noun: 'quarterback',
    nounPlural: 'quarterbacks',
    metricLabel: 'documented starts',
    searchHint: 'Search a name, a season, a coach…',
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
