import { createPublicClient } from '@/lib/supabase/public';
import type { HistoryEntry, HistoryPage } from '@/lib/database.types';
import type { Sport } from '@/lib/results';

export { isRivalryPage } from '@/lib/history-shared';
import { RIVALRY_OPPONENT } from '@/lib/history-shared';

/*
 * Explicit column list rather than `*`.
 *
 * history_entries carries an `fts` tsvector (migration 006). PostgREST returns
 * it as text on `select('*')`, so a page with 130 season entries was shipping
 * 130 serialised search vectors that nothing renders. Filtering on fts still
 * works — you just must not select it.
 *
 * summary_html IS listed: the page renders teasers from it via entryTeaser().
 */
const ENTRY_SELECT = `
  id, page_id, year, title, record, result, points_for, points_against,
  opponent, venue, coach, summary_html, is_highlight, created_at, updated_at,
  sport
`;

/**
 * The reference pages for one sport, for that sport's hub.
 *
 * Sport defaults to 'football' (migration 018) so /history keeps listing the
 * four football sections and nothing else; the basketball hub asks for its
 * own three.
 */
export async function getHistoryPages(sport: Sport = 'football'): Promise<HistoryPage[]> {
  const supabase = createPublicClient(300);
  const { data } = await supabase
    .from('history_pages').select('*').eq('sport', sport).order('sort_order');
  return (data ?? []) as HistoryPage[];
}

export async function getHistoryPage(slug: string) {
  const supabase = createPublicClient(120);

  const { data: page } = await supabase
    .from('history_pages').select('*').eq('slug', slug).maybeSingle();

  if (!page) return null;

  const { data: entries } = await supabase
    .from('history_entries')
    .select(ENTRY_SELECT)
    .eq('page_id', (page as HistoryPage).id)
    .order('year', { ascending: false });

  return {
    page: page as HistoryPage,
    entries: (entries ?? []) as HistoryEntry[],
  };
}

/**
 * How many entries sit behind each reference page, keyed by page slug.
 *
 * One query rather than one per section: the hubs want a count on every card,
 * and five round trips to render five numbers is five too many. Only page_id
 * is selected, so the rows are a uuid each.
 */
export async function entryCountsByPage(sport: Sport = 'football') {
  const supabase = createPublicClient(300);
  const [{ data: pages }, { data: rows }] = await Promise.all([
    supabase.from('history_pages').select('id, slug').eq('sport', sport),
    supabase.from('history_entries').select('page_id').eq('sport', sport).limit(5000),
  ]);

  const slugOf = new Map(((pages ?? []) as { id: string; slug: string }[]).map((p) => [p.id, p.slug]));
  const counts = new Map<string, number>();
  for (const r of (rows ?? []) as { page_id: string }[]) {
    const slug = slugOf.get(r.page_id);
    if (slug) counts.set(slug, (counts.get(slug) ?? 0) + 1);
  }
  return counts;
}

/** Series record computed from entries — only meaningful on rivalry pages. */
export function seriesRecord(entries: HistoryEntry[]) {
  return entries.reduce(
    (acc, e) => {
      if (e.result === 'W') acc.wins += 1;
      else if (e.result === 'L') acc.losses += 1;
      else if (e.result === 'T') acc.ties += 1;
      return acc;
    },
    { wins: 0, losses: 0, ties: 0 }
  );
}

/** Group entries by decade for jump navigation. */
export function byDecade(entries: HistoryEntry[]) {
  const map = new Map<number, HistoryEntry[]>();
  entries.forEach((e) => {
    const decade = Math.floor(e.year / 10) * 10;
    const list = map.get(decade) ?? [];
    list.push(e);
    map.set(decade, list);
  });
  return Array.from(map.entries()).sort((a, b) => b[0] - a[0]);
}


/** A single entry plus its page, for the individual entry route. */
export async function getHistoryEntry(slug: string, year: number) {
  const supabase = createPublicClient(120);

  const { data: page } = await supabase
    .from('history_pages').select('*').eq('slug', slug).maybeSingle();
  if (!page) return null;

  const { data: rows } = await supabase
    .from('history_entries')
    .select(ENTRY_SELECT)
    .eq('page_id', (page as HistoryPage).id)
    .eq('year', year)
    .limit(1);

  const entry = (rows ?? [])[0] as HistoryEntry | undefined;
  if (!entry) return null;

  // Neighbouring years, for prev/next links. These also give crawlers a path
  // through every entry without relying on the index page alone.
  const [{ data: olderRows }, { data: newerRows }] = await Promise.all([
    supabase
      .from('history_entries')
      .select('year, title')
      .eq('page_id', (page as HistoryPage).id)
      .lt('year', year)
      .order('year', { ascending: false })
      .limit(1),
    supabase
      .from('history_entries')
      .select('year, title')
      .eq('page_id', (page as HistoryPage).id)
      .gt('year', year)
      .order('year', { ascending: true })
      .limit(1),
  ]);

  return {
    page: page as HistoryPage,
    entry,
    older: (olderRows ?? [])[0] as { year: number; title: string | null } | undefined,
    newer: (newerRows ?? [])[0] as { year: number; title: string | null } | undefined,
  };
}

/**
 * Every entry URL, for the sitemap.
 *
 * Rivalry meetings are left out when the game log has the same game: those
 * addresses permanently redirect there now, and listing a redirect in a
 * sitemap asks a crawler to spend its budget learning that.
 */
export async function getAllHistoryEntryPaths() {
  const supabase = createPublicClient(900);
  const [{ data }, { data: rivalryGames }] = await Promise.all([
    supabase
      .from('history_entries')
      .select('year, updated_at, page:history_pages!history_entries_page_id_fkey ( slug )')
      .eq('sport', 'football')
      .order('year', { ascending: false })
      .limit(2000),
    supabase
      .from('history_games')
      .select('season, opponent_slug')
      .eq('sport', 'football')
      .in('opponent_slug', Object.values(RIVALRY_OPPONENT))
      .limit(500),
  ]);

  const logged = new Set(
    ((rivalryGames ?? []) as { season: number; opponent_slug: string }[])
      .map((g) => `${g.opponent_slug}:${g.season}`),
  );

  return ((data ?? []) as unknown as {
    year: number;
    updated_at: string;
    page: { slug: string } | null;
  }[])
    .filter((r) => r.page?.slug)
    .filter((r) => {
      const opponent = RIVALRY_OPPONENT[r.page!.slug];
      return !opponent || !logged.has(`${opponent}:${r.year}`);
    })
    .map((r) => ({ slug: r.page!.slug, year: r.year, updatedAt: r.updated_at }));
}

/**
 * A deterministic sample of archive entries, for the "From the archive" rail.
 *
 * The seed is the post slug, so every article links to a *different* handful of
 * entries. That matters: a fixed "latest three" block would funnel every
 * article's internal links into the same three pages and leave the rest of the
 * archive with nothing pointing at it. Spread across twenty articles, this
 * puts sixty-odd entries one click from a page Google already crawls, which is
 * the actual fix for "Discovered — currently not indexed".
 *
 * Deterministic rather than random so the rail is stable between renders and
 * can be cached.
 */
export async function getArchiveLinks(seed: string, limit = 4) {
  const supabase = createPublicClient(900);
  const { data } = await supabase
    .from('history_entries')
    .select('year, title, page:history_pages!history_entries_page_id_fkey ( slug, title )')
    /* The rail links /history/<page-slug>/<year>, which is a football URL.
       A basketball entry sits at /history/basketball/seasons/<year>, so it
       would 404 from here. */
    .eq('sport', 'football')
    .limit(600);

  const rows = ((data ?? []) as unknown as {
    year: number;
    title: string | null;
    page: { slug: string; title: string } | null;
  }[])
    .filter((r) => r.page?.slug)
    /* Rivalry meetings now live in the game log and these addresses redirect
       there. The whole point of this rail is to hand crawlers a direct path
       into the archive from the most-crawled page on the site, so a hop
       would defeat it. Seasons only. */
    .filter((r) => !RIVALRY_OPPONENT[r.page!.slug]);

  if (!rows.length) return [];

  // Cheap stable string hash — no crypto needed, it just has to be consistent.
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;

  const step = Math.max(1, Math.floor(rows.length / Math.max(1, limit)));
  const picked: typeof rows = [];
  const used = new Set<number>();
  for (let i = 0; i < limit && picked.length < rows.length; i++) {
    let idx = (h + i * step) % rows.length;
    while (used.has(idx)) idx = (idx + 1) % rows.length;
    used.add(idx);
    picked.push(rows[idx]);
  }

  return picked.map((r) => ({
    year: r.year,
    title: r.title,
    slug: r.page!.slug,
    pageTitle: r.page!.title,
  }));
}

/** Plain-text teaser from an entry's write-up. */
export function entryTeaser(html: string, length = 180) {
  const text = html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  return text.length > length ? `${text.slice(0, length).trimEnd()}\u2026` : text;
}
