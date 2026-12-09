import { createPublicClient } from '@/lib/supabase/public';
import {
  crosslink, linkSeasonYears, type CrosslinkOptions, type LinkTarget,
} from '@/lib/crosslink-shared';
import type { PersonKind } from '@/lib/database.types';
import { PEOPLE_DIRECTORIES } from '@/lib/people-shared';

export { crosslink, linkSeasonYears } from '@/lib/crosslink-shared';
export type { LinkTarget, LinkKind } from '@/lib/crosslink-shared';

/*
 * The link dictionary, assembled from the archive itself.
 *
 * Deliberately NOT a hand-written list of names. A hand-written list is wrong
 * the moment a season is added, and this archive gains seasons regularly. Every
 * entry here is a row that exists, so a generated link cannot 404.
 *
 * Four queries, all tiny: names, slugs and year spans only. No summary_html,
 * no fts — see the note at the top of lib/queries.ts for what selecting those
 * costs.
 */

/**
 * The window this runs in: the whole archive.
 *
 * It started as the modern decade and was widened once that decade had been
 * read over and the audit was clean. The lower bound is Michigan's first
 * season; the upper bound is open, so a season added in future is linked the
 * day it lands with no change here — which is the main reason this runs at
 * render time rather than rewriting stored HTML.
 *
 * The era rules do the work that the narrow window used to do. A name is only
 * linked to someone whose years contain or nearly contain the page's year, so
 * an 1890s season cannot pick up a 1990s player who happens to share a
 * surname, and a name claimed by two different men in two different eras is
 * dropped rather than guessed at.
 */
export const CROSSLINK_FROM = 1879;
export const CROSSLINK_TO = 2100;

export const inCrosslinkWindow = (year: number | null | undefined) =>
  year !== null && year !== undefined && year >= CROSSLINK_FROM && year <= CROSSLINK_TO;

/**
 * A coach or a player is in the window if any part of his career is.
 *
 * Jim Harbaugh's tenure starts in 2015, a year before the window opens, and
 * his page is obviously part of the modern decade; keying off the start year
 * alone would have left it out. An open-ended tenure (the current coach) runs
 * to the present, so a null end counts as still going.
 */
export const overlapsCrosslinkWindow = (
  first: number | null | undefined,
  last: number | null | undefined,
) => (first ?? -Infinity) <= CROSSLINK_TO && (last ?? CROSSLINK_TO) >= CROSSLINK_FROM;

/* A coach or player page always gets linked now that the window is the whole
   archive; these two stay as the single place the scope is expressed. */

/**
 * The year to disambiguate a person's or a coach's own page by.
 *
 * His last Michigan year, because that is when his page's prose is mostly
 * set: a coach's write-up talks about how his tenure ended, and a player's
 * about where his career finished. Falls back to the first year, and to
 * undefined when the archive records neither — in which case the linker
 * simply drops any name it cannot resolve, which is the safe direction.
 */
export const windowYear = (
  first: number | null | undefined,
  last: number | null | undefined,
): number | undefined => last ?? first ?? undefined;

/*
 * When a man is in more than one directory — Blake Corum is an All-American
 * and a running back; Tom Harmon is an All-American, a running back AND a
 * defensive back — one page has to win the name.
 *
 * Order matters and is deliberate. The honour page wins first, because that
 * is the page about why he is remembered; the position registers follow in
 * the order they joined the archive, so a directory added later never steals
 * a name from a page that already existed. The "also in this archive" rail on
 * each page carries the rest.
 */
const KIND_PRIORITY: PersonKind[] = [
  'all-american', 'quarterback', 'running-back',
  'defensive-back', 'offensive-lineman',
];
/* One source of truth for where a directory lives — see people-shared.ts.
   A second copy here went stale the moment a fourth directory arrived. */
const personRoot = (kind: PersonKind) => PEOPLE_DIRECTORIES[kind].root;

/*
 * The two sports keep separate dictionaries and separate URL roots.
 *
 * They share the tables but never the pages, so mixing them would send a
 * reader from a basketball game to a football series. Juwan Howard and Fritz
 * Crisler have nothing to do with each other's write-ups.
 */
export type LinkSport = 'football' | 'basketball';

const ROOTS: Record<LinkSport, { seasons: string; game: string; series: string; coach: string }> = {
  football: {
    seasons: '/history/seasons',
    game: '/history/results',
    series: '/history/results/vs',
    coach: '/history/coaches',
  },
  basketball: {
    seasons: '/history/basketball/seasons',
    game: '/history/basketball/results',
    series: '/history/basketball/results/vs',
    coach: '/history/basketball/coaches',
  },
};

export const linkRoots = (sport: LinkSport) => ROOTS[sport];

type Cache = { at: number; targets: LinkTarget[]; years: Set<number> };
const cached: Partial<Record<LinkSport, Cache>> = {};
const TTL_MS = 5 * 60 * 1000;

const fresh = (sport: LinkSport) => {
  const c = cached[sport];
  return c && Date.now() - c.at < TTL_MS ? c : null;
};

export async function linkDictionary(sport: LinkSport = 'football'): Promise<LinkTarget[]> {
  return (fresh(sport) ?? await buildCache(sport)).targets;
}

/** The seasons that have a page, so a year reference cannot 404. */
export async function seasonYears(sport: LinkSport = 'football'): Promise<Set<number>> {
  return (fresh(sport) ?? await buildCache(sport)).years;
}

async function buildCache(sport: LinkSport): Promise<Cache> {
  const roots = ROOTS[sport];
  const supabase = createPublicClient(300);

  const [coachRes, peopleRes, gameRes, proRes] = await Promise.all([
    supabase
      .from('history_coaches')
      .select('slug, name, tenure_from, tenure_to')
      .eq('sport', sport)
      .limit(100),
    supabase
      .from('history_people')
      .select('slug, kind, name, first_year, last_year')
      .eq('sport', sport)
      .limit(2000),
    /* Opponents, for the series pages. One row per opponent is all we need,
       so this reads the distinct pairs and dedupes in memory — cheaper than a
       group-by through PostgREST. */
    supabase
      .from('history_games')
      .select('opponent, opponent_slug, season')
      .eq('sport', sport)
      .limit(2000),
    supabase
      .from('pro_players')
      .select('slug, name, michigan_years')
      .limit(500),
  ]);

  const targets: LinkTarget[] = [];

  for (const c of coachRes.data ?? []) {
    const row = c as { slug: string; name: string; tenure_from: number; tenure_to: number | null };
    targets.push({
      phrase: row.name,
      href: `${roots.coach}/${row.slug}`,
      kind: 'coach',
      firstYear: row.tenure_from,
      lastYear: row.tenure_to,
    });
  }

  /* People: one target per man, the highest-priority directory he is in. */
  const best = new Map<string, { kind: PersonKind; slug: string; first: number | null; last: number | null }>();
  for (const p of peopleRes.data ?? []) {
    const row = p as { slug: string; kind: PersonKind; name: string; first_year: number | null; last_year: number | null };
    const seen = best.get(row.name);
    const rank = (k: PersonKind) => KIND_PRIORITY.indexOf(k);
    if (!seen || rank(row.kind) < rank(seen.kind)) {
      best.set(row.name, { kind: row.kind, slug: row.slug, first: row.first_year, last: row.last_year });
    } else if (seen) {
      /* Widen the span so an era check sees everything known about him. */
      seen.first = Math.min(seen.first ?? Infinity, row.first_year ?? Infinity) || seen.first;
      seen.last = Math.max(seen.last ?? -Infinity, row.last_year ?? -Infinity) || seen.last;
    }
  }
  Array.from(best.keys()).forEach((name) => {
    const v = best.get(name)!;
    targets.push({
      phrase: name,
      href: `${personRoot(v.kind)}/${v.slug}`,
      kind: 'player',
      firstYear: v.first !== null && Number.isFinite(v.first) ? v.first : null,
      lastYear: v.last !== null && Number.isFinite(v.last) ? v.last : null,
    });
  });

  /* Opponents -> the all-time series page, which is the richest thing to send
     a reader to: "Michigan State" on a 2021 page opens the whole series. */
  const opponents = new Map<string, { slug: string; first: number; last: number }>();
  for (const g of gameRes.data ?? []) {
    const row = g as { opponent: string; opponent_slug: string | null; season: number };
    if (!row.opponent_slug) continue;
    const seen = opponents.get(row.opponent);
    if (!seen) opponents.set(row.opponent, { slug: row.opponent_slug, first: row.season, last: row.season });
    else { seen.first = Math.min(seen.first, row.season); seen.last = Math.max(seen.last, row.season); }
  }
  Array.from(opponents.keys()).forEach((name) => {
    targets.push({
      phrase: name,
      href: `${roots.series}/${opponents.get(name)!.slug}`,
      kind: 'opponent',
      firstYear: null,
      lastYear: null,
    });
  });

  /*
   * Pro Blue, last and lowest priority: a man who has an archive page keeps
   * it, because on a Michigan history page his Michigan career is the point.
   * Pro Blue only catches the ones with no archive page at all.
   */
  const claimed = new Set(targets.map((t) => t.phrase.toLowerCase()));
  for (const p of proRes.data ?? []) {
    const row = p as { slug: string; name: string; michigan_years: string | null };
    if (claimed.has(row.name.toLowerCase())) continue;
    const years = (row.michigan_years ?? '').match(/\d{4}/g)?.map(Number) ?? [];
    targets.push({
      phrase: row.name,
      href: `/pro/${row.slug}`,
      kind: 'player',
      firstYear: years.length ? Math.min(...years) : null,
      lastYear: years.length ? Math.max(...years) : null,
    });
  }

  /*
   * Which football seasons have an entry page. Read rather than assumed: a
   * year link to a season that was never written would be a 404, and this
   * archive is still filling years in.
   */
  const { data: seasonRows } = await supabase
    .from('history_entries')
    .select('year, page:history_pages!history_entries_page_id_fkey ( slug, sport )')
    .limit(400);
  const years = new Set<number>();
  for (const r of (seasonRows ?? []) as unknown as
    { year: number; page: { slug: string; sport: string } | null }[]) {
    if (r.page?.slug === 'seasons' && r.page?.sport === sport) years.add(r.year);
  }

  /*
   * Pro Blue is football-only in practice for the NFL list, but an NBA
   * Wolverine on a basketball page is just as useful, so it is not fenced by
   * sport — the league column decides who is who and the names do not collide.
   */
  const entry: Cache = { at: Date.now(), targets, years };
  cached[sport] = entry;
  return entry;
}

/**
 * Link a stored write-up for display.
 *
 * Returns the HTML unchanged when the page is outside the window, so a caller
 * can apply it unconditionally and the window stays defined in one place.
 */
export async function linkify(
  html: string | null | undefined,
  opts: CrosslinkOptions & { year?: number; selfYear?: number; sport?: LinkSport } = {},
): Promise<string> {
  if (!html) return '';
  if (!inCrosslinkWindow(opts.year)) return html;
  const { html: out } = await linkifyWithReport(html, opts);
  return out;
}

/** The same, but also reporting what it linked — for the audit script. */
export async function linkifyWithReport(
  html: string | null | undefined,
  opts: CrosslinkOptions & { year?: number; selfYear?: number; sport?: LinkSport } = {},
) {
  if (!html) return { html: '', linked: [], years: [] as number[] };
  if (!inCrosslinkWindow(opts.year)) return { html, linked: [], years: [] as number[] };

  const sport = opts.sport ?? 'football';
  const [targets, years] = await Promise.all([linkDictionary(sport), seasonYears(sport)]);

  /* Names first, then season years. Order matters: the year pass is told
     which destinations the name pass already used, so neither duplicates the
     other, and both refuse to touch text inside an anchor. */
  const first = crosslink(html, targets, opts);
  const second = linkSeasonYears(first.html, years, {
    root: ROOTS[sport].seasons,
    /* Only a season page suppresses its own year. A 2023 GAME page should
       absolutely link "2023" to the 2023 season — that is the single most
       useful link it has — so the caller says so explicitly rather than it
       being inferred from the era year. */
    selfYear: opts.selfYear,
    alreadyLinked: new Set(first.linked.map((l) => l.href)),
  });
  return { html: second.html, linked: first.linked, years: second.linked };
}
