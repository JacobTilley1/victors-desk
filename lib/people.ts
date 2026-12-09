import { createPublicClient } from '@/lib/supabase/public';
import type {
  HistoryPerson, HistoryPersonSeason, HistorySport, PersonKind,
} from '@/lib/database.types';

export { PEOPLE_DIRECTORIES, directoryOf, personHref } from '@/lib/people-shared';

/*
 * The people directories: All-Americans and starting quarterbacks.
 *
 * Explicit column lists, as everywhere else here — history_people carries an
 * `fts` tsvector and a write-up of a few thousand words per person, and a
 * directory page renders 180 rows. Selecting either would ship a book to
 * draw a list.
 */
const LIST_SELECT = `
  id, sport, kind, slug, name, position, dek, era,
  first_year, last_year, metric, metric_label, facts,
  is_highlight, sort_order
`;

const FULL_SELECT = `${LIST_SELECT}, summary_html, created_at, updated_at`;

/** Everyone in a directory, chronological. */
export async function getPeople(
  kind: PersonKind,
  sport: HistorySport = 'football',
): Promise<HistoryPerson[]> {
  const supabase = createPublicClient(300);
  const { data } = await supabase
    .from('history_people')
    .select(LIST_SELECT)
    .eq('sport', sport)
    .eq('kind', kind)
    .order('sort_order')
    .limit(1000);

  /* summary_html is not selected for a list; the type wants it present. */
  return ((data ?? []) as unknown as Omit<HistoryPerson, 'summary_html' | 'created_at' | 'updated_at'>[])
    .map((p) => ({ ...p, summary_html: '', created_at: '', updated_at: '' }));
}

/** One person, with the people either side of them in the directory. */
export async function getPerson(
  kind: PersonKind,
  slug: string,
  sport: HistorySport = 'football',
) {
  const supabase = createPublicClient(120);
  const { data } = await supabase
    .from('history_people')
    .select(FULL_SELECT)
    .eq('sport', sport)
    .eq('kind', kind)
    .eq('slug', slug)
    .maybeSingle();

  if (!data) return null;
  const person = data as unknown as HistoryPerson;

  /* Neighbours give a reader a way through the directory, and a crawler a
     path to every page from any one of them. */
  const [{ data: before }, { data: after }] = await Promise.all([
    supabase
      .from('history_people')
      .select('slug, name, first_year')
      .eq('sport', sport).eq('kind', kind)
      .lt('sort_order', person.sort_order)
      .order('sort_order', { ascending: false })
      .limit(1),
    supabase
      .from('history_people')
      .select('slug, name, first_year')
      .eq('sport', sport).eq('kind', kind)
      .gt('sort_order', person.sort_order)
      .order('sort_order', { ascending: true })
      .limit(1),
  ]);

  /*
   * The same man's entry in the archive's other directories.
   *
   * Willie Heston is an All-American and a running back; Blake Corum is both;
   * Bob Timberlake is an All-American and a quarterback. Each of those is two
   * pages about one person, and without this they do not know about each
   * other — which left Heston's running-back page with nothing at all to link
   * to, because a page cannot link its own subject's name in its own prose.
   *
   * Matched on the name, which is what the directories themselves are keyed
   * by; the slug differs between them often enough that matching on it would
   * miss.
   */
  const { data: siblings } = await supabase
    .from('history_people')
    .select('kind, slug, name')
    .eq('sport', sport)
    .eq('name', person.name)
    .neq('kind', kind)
    .limit(5);

  type Neighbour = { slug: string; name: string; first_year: number | null };
  return {
    person,
    earlier: (before ?? [])[0] as Neighbour | undefined,
    later: (after ?? [])[0] as Neighbour | undefined,
    alsoIn: (siblings ?? []) as { kind: PersonKind; slug: string; name: string }[],
  };
}

/** The year-by-year register that sits under a directory. */
export async function getPersonSeasons(
  kind: PersonKind,
  sport: HistorySport = 'football',
): Promise<HistoryPersonSeason[]> {
  const supabase = createPublicClient(300);
  const { data } = await supabase
    .from('history_person_seasons')
    .select('id, sport, kind, season, team_record, starters_html, note')
    .eq('sport', sport)
    .eq('kind', kind)
    .order('season', { ascending: false })
    .limit(400);
  return (data ?? []) as HistoryPersonSeason[];
}

/** Every person URL, for the sitemap. */
export async function getAllPeoplePaths(sport: HistorySport = 'football') {
  const supabase = createPublicClient(900);
  const { data } = await supabase
    .from('history_people')
    .select('kind, slug, updated_at')
    .eq('sport', sport)
    .limit(2000);
  return (data ?? []) as { kind: PersonKind; slug: string; updated_at: string }[];
}
