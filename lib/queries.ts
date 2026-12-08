import { createClient } from '@/lib/supabase/server';
import { createPublicClient } from '@/lib/supabase/public';
import type { PersonKind, PostWithAuthor, ThreadWithMeta } from '@/lib/database.types';
import { PEOPLE_DIRECTORIES, yearsLabel } from '@/lib/people-shared';

/*
 * Never `select('*')` on posts.
 *
 * The table carries three columns that are enormous and that no listing view
 * ever renders: content_html, content_json (the ProseMirror document, usually
 * bigger than the HTML) and fts (a stored tsvector, serialised to text over
 * the wire). Together they run ~30-40 KB per row on a normal article.
 *
 * A `*` card query therefore ships tens of kilobytes to render a headline and
 * a thumbnail. The homepage alone pulls 70 rows — that is how this project
 * burned 10 GB of Supabase egress in a month and got pushed onto a paid plan.
 *
 * CARD_SELECT is every column a PostCard actually touches, and nothing else.
 */
const CARD_SELECT = `
  id, author_id, title, slug, excerpt, cover_image_url, team, status,
  read_minutes, view_count, published_at, created_at, updated_at,
  author:profiles!posts_author_id_fkey ( id, display_name, avatar_url )
`;

/** The card columns plus the body — for the article page only. */
const FULL_SELECT = `${CARD_SELECT}, content_html`;

/*
 * Same rule for threads: forum_threads has an fts tsvector (migration 004),
 * and `body` is capped at 20,000 characters. Neither is rendered in a thread
 * list — the homepage rail and the category index show titles and counts.
 */
const THREAD_SELECT = `
  id, category_id, author_id, title, is_pinned, is_locked, is_hidden,
  reply_count, view_count, last_activity_at, created_at,
  author:profiles!forum_threads_author_id_fkey ( id, display_name, avatar_url, role ),
  category:forum_categories!forum_threads_category_id_fkey ( id, name, slug, accent )
`;

export async function getPublishedPosts(opts: {
  limit?: number;
  offset?: number;
  team?: string | null;
  search?: string | null;
} = {}) {
  const supabase = createPublicClient();
  let q = supabase
    .from('posts')
    .select(CARD_SELECT, { count: 'exact' })
    .eq('status', 'published')
    // Scheduled posts carry a future published_at and stay hidden until then.
    .lte('published_at', new Date().toISOString())
    .order('published_at', { ascending: false });

  if (opts.team) q = q.eq('team', opts.team);
  // Full-text over title, excerpt and body — see migration 004.
  if (opts.search) q = q.textSearch('fts', opts.search, { type: 'websearch' });

  const from = opts.offset ?? 0;
  const to = from + (opts.limit ?? 12) - 1;
  q = q.range(from, to);

  const { data, count, error } = await q;
  if (error) return { posts: [] as PostWithAuthor[], count: 0 };
  return { posts: (data ?? []) as unknown as PostWithAuthor[], count: count ?? 0 };
}

export async function getPostBySlug(slug: string) {
  const supabase = createClient();
  const { data } = await supabase.from('posts').select(FULL_SELECT).eq('slug', slug).maybeSingle();
  return (data as unknown as PostWithAuthor) ?? null;
}

export async function getRecentThreads(limit = 6) {
  const supabase = createPublicClient(30);
  const { data } = await supabase
    .from('forum_threads')
    .select(THREAD_SELECT)
    .eq('is_hidden', false)
    .order('last_activity_at', { ascending: false })
    .limit(limit);

  return (data ?? []) as unknown as ThreadWithMeta[];
}

export async function getCommentCounts(postIds: string[]) {
  if (!postIds.length) return {} as Record<string, number>;
  const supabase = createPublicClient(30);
  const { data } = await supabase
    .from('comments')
    .select('post_id')
    .in('post_id', postIds)
    .eq('is_hidden', false);

  const counts: Record<string, number> = {};
  (data ?? []).forEach((row: { post_id: string }) => {
    counts[row.post_id] = (counts[row.post_id] ?? 0) + 1;
  });
  return counts;
}

export async function getSiteStats() {
  const supabase = createPublicClient(300);
  const [posts, members, threads, views] = await Promise.all([
    supabase.from('posts').select('id', { count: 'exact', head: true }).eq('status', 'published'),
    supabase.from('profiles').select('id', { count: 'exact', head: true }),
    supabase.from('forum_threads').select('id', { count: 'exact', head: true }).eq('is_hidden', false),
    supabase.from('posts').select('view_count').eq('status', 'published'),
  ]);

  const reads = (views.data ?? []).reduce(
    (n: number, row: { view_count: number }) => n + (row.view_count ?? 0),
    0
  );

  return {
    posts: posts.count ?? 0,
    members: members.count ?? 0,
    threads: threads.count ?? 0,
    reads,
  };
}


/**
 * A thing the site search can return.
 *
 * Every archive table carries an `fts` tsvector, so they can all be searched
 * the same way and folded into one shape here rather than teaching the search
 * page about six different row types. `href` is built where the row is read,
 * because the URL depends on the sport and the page it belongs to and nothing
 * downstream should have to know that.
 */
export type SearchHit = {
  kind: 'season' | 'rivalry' | 'game' | 'coach' | 'player' | 'honoree';
  id: string;
  href: string;
  title: string;
  /** the line under the title: a record, a score, a tenure */
  meta: string | null;
  teaser: string | null;
  /** "Football" / "Basketball" / "NFL" / "NBA" */
  tag: string;
};

const strip = (html: string | null, length = 150) => {
  const text = (html ?? '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  if (!text) return null;
  return text.length > length ? `${text.slice(0, length).trimEnd()}\u2026` : text;
};

/**
 * Site-wide search.
 *
 * Articles and forum threads, plus the archive: seasons, rivalry meetings,
 * the game log, the coaches and Pro Blue. Seven queries in parallel, each
 * capped, each filtering on `fts` without selecting it — filtering on a
 * tsvector is free, shipping one is not (see the note at the top of this
 * file).
 *
 * Searching only the articles and the forum used to miss the largest part of
 * the site by a wide margin.
 */
export async function searchEverything(query: string) {
  const term = query.trim();
  const empty = {
    posts: [] as PostWithAuthor[],
    threads: [] as ThreadWithMeta[],
    archive: [] as SearchHit[],
    players: [] as SearchHit[],
  };
  if (!term) return empty;

  const supabase = createPublicClient(30);
  const ts = { type: 'websearch' as const };

  const [postRes, threadRes, entryRes, gameRes, coachRes, playerRes, peopleRes] = await Promise.all([
    supabase
      .from('posts')
      .select(CARD_SELECT)
      .eq('status', 'published')
      .lte('published_at', new Date().toISOString())
      // Filtering on fts is free; *selecting* it is what costs. Results render
      // as cards, so the body never has to cross the wire.
      .textSearch('fts', term, ts)
      .order('published_at', { ascending: false })
      .limit(25),
    supabase
      .from('forum_threads')
      // The one thread query that genuinely needs `body`: /search renders a
      // two-line snippet of it under each result. Capped at 25 rows.
      .select(`${THREAD_SELECT}, body`)
      .eq('is_hidden', false)
      .textSearch('fts', term, ts)
      .order('last_activity_at', { ascending: false })
      .limit(25),
    supabase
      .from('history_entries')
      .select(`id, year, title, record, result, points_for, points_against, summary_html, sport,
               page:history_pages!history_entries_page_id_fkey ( slug, title, kind )`)
      .textSearch('fts', term, ts)
      .order('year', { ascending: false })
      .limit(20),
    supabase
      .from('history_games')
      .select('id, slug, season, opponent, result, points_for, points_against, headline, summary_html, sport, stage, postseason')
      .textSearch('fts', term, ts)
      .order('season', { ascending: false })
      .limit(20),
    supabase
      .from('history_coaches')
      .select('id, slug, name, tenure_from, tenure_to, is_current, wins, losses, era_title, summary_html, sport')
      .textSearch('fts', term, ts)
      .order('tenure_from', { ascending: false })
      .limit(10),
    supabase
      .from('pro_players')
      .select('id, slug, name, league, position, pro_team, michigan_years, accolades, bio_html')
      .textSearch('fts', term, ts)
      .order('name')
      .limit(20),
    supabase
      .from('history_people')
      .select('id, kind, slug, name, position, dek, first_year, last_year, metric, metric_label, summary_html, sport')
      .textSearch('fts', term, ts)
      .order('sort_order')
      .limit(20),
  ]);

  type EntryRow = {
    id: string; year: number; title: string | null; record: string | null;
    result: string | null; points_for: number | null; points_against: number | null;
    summary_html: string; sport: string;
    page: { slug: string; title: string; kind: string } | null;
  };
  type GameRow = {
    id: string; slug: string; season: number; opponent: string; result: string | null;
    points_for: number | null; points_against: number | null; headline: string | null;
    summary_html: string; sport: string; stage: string | null; postseason: string | null;
  };
  type CoachRow = {
    id: string; slug: string; name: string; tenure_from: number; tenure_to: number | null;
    is_current: boolean; wins: number | null; losses: number | null;
    era_title: string | null; summary_html: string; sport: string;
  };
  type PlayerRow = {
    id: string; slug: string; name: string; league: string; position: string | null;
    pro_team: string | null; michigan_years: string | null; accolades: string | null;
    bio_html: string;
  };

  type PersonRow = {
    id: string; kind: PersonKind; slug: string; name: string; position: string | null;
    dek: string | null; first_year: number | null; last_year: number | null;
    metric: number; metric_label: string | null; summary_html: string; sport: string;
  };

  const seasonLabel = (endYear: number) => `${endYear - 1}\u2013${String(endYear).slice(-2)}`;

  const archive: SearchHit[] = [];

  for (const e of (entryRes.data ?? []) as unknown as EntryRow[]) {
    if (!e.page) continue;
    const hoops = e.sport === 'basketball';
    const label = hoops ? seasonLabel(e.year) : String(e.year);
    const rivalry = e.page.kind === 'rivalry';
    archive.push({
      kind: rivalry ? 'rivalry' : 'season',
      id: e.id,
      /* A basketball season lives under its own route; a football one, and
         every rivalry meeting, is /history/<page>/<year>. */
      href: hoops
        ? `/history/basketball/seasons/${e.year}`
        : `/history/${e.page.slug}/${e.year}`,
      title: e.title ? `${label} \u2014 ${e.title}` : `${label} ${e.page.title}`,
      meta: rivalry
        ? e.result && e.points_for !== null
          ? `${e.result} ${e.points_for}\u2013${e.points_against}`
          : null
        : e.record,
      teaser: strip(e.summary_html),
      tag: hoops ? 'Basketball' : 'Football',
    });
  }

  for (const g of (gameRes.data ?? []) as unknown as GameRow[]) {
    const hoops = g.sport === 'basketball';
    const label = hoops ? seasonLabel(g.season) : String(g.season);
    archive.push({
      kind: 'game',
      id: g.id,
      href: hoops ? `/history/basketball/results/${g.slug}` : `/history/results/${g.slug}`,
      title: `${label} vs. ${g.opponent}`,
      meta: [
        g.result && g.points_for !== null ? `${g.result} ${g.points_for}\u2013${g.points_against}` : null,
        g.stage ?? g.postseason,
      ].filter(Boolean).join(' \u00b7 ') || null,
      teaser: g.headline ?? strip(g.summary_html),
      tag: hoops ? 'Basketball' : 'Football',
    });
  }

  for (const c of (coachRes.data ?? []) as unknown as CoachRow[]) {
    const hoops = c.sport === 'basketball';
    const span = c.is_current || c.tenure_to === null
      ? `${c.tenure_from}\u2013present`
      : c.tenure_to === c.tenure_from ? `${c.tenure_from}` : `${c.tenure_from}\u2013${c.tenure_to}`;
    archive.push({
      kind: 'coach',
      id: c.id,
      href: hoops ? `/history/basketball/coaches/${c.slug}` : `/history/coaches/${c.slug}`,
      title: c.name,
      meta: [span, c.wins !== null && c.losses !== null ? `${c.wins}-${c.losses}` : null]
        .filter(Boolean).join(' \u00b7 '),
      teaser: c.era_title ?? strip(c.summary_html),
      tag: hoops ? 'Basketball' : 'Football',
    });
  }

  /* All-Americans and starting quarterbacks. They are people, not events, so
     they sort into the archive block beside the coaches rather than into Pro
     Blue, which is specifically the professional ranks. */
  for (const p of (peopleRes.data ?? []) as unknown as PersonRow[]) {
    const dir = PEOPLE_DIRECTORIES[p.kind];
    if (!dir) continue;
    const years = yearsLabel(p.first_year, p.last_year);
    archive.push({
      kind: 'honoree',
      id: p.id,
      href: `${dir.root}/${p.slug}`,
      title: p.name,
      meta: [
        years,
        p.position,
        p.metric > 0 ? `${p.metric} ${p.metric_label ?? dir.metricLabel}` : null,
      ].filter(Boolean).join(' \u00b7 ') || null,
      teaser: p.dek ?? strip(p.summary_html),
      tag: dir.title,
    });
  }

  const players: SearchHit[] = ((playerRes.data ?? []) as unknown as PlayerRow[]).map((p) => ({
    kind: 'player' as const,
    id: p.id,
    href: `/pro/${p.slug}`,
    title: p.name,
    meta: [p.position, p.pro_team, p.michigan_years && `Michigan ${p.michigan_years}`]
      .filter(Boolean).join(' \u00b7 ') || null,
    teaser: p.accolades ?? strip(p.bio_html),
    tag: p.league.toUpperCase(),
  }));

  return {
    posts: (postRes.data ?? []) as unknown as PostWithAuthor[],
    threads: (threadRes.data ?? []) as unknown as ThreadWithMeta[],
    archive,
    players,
  };
}

/**
 * Most-read articles for the last seven days.
 *
 * Prefers Google Analytics, which counts real readers. Falls back to the
 * cumulative counter on each post when GA isn't configured — less accurate and
 * not time-boxed, but better than an empty module.
 */
export async function getMostRead(limit = 5): Promise<{ post: PostWithAuthor; views: number }[]> {
  const supabase = createPublicClient(600);
  // 60 rows to rank 5. That is fine on CARD_SELECT (a few KB) and was
  // catastrophic on `*` — this single query was the largest egress line item
  // on the site, and it runs on the homepage.
  const { data } = await supabase
    .from('posts')
    .select(CARD_SELECT)
    .eq('status', 'published')
    .lte('published_at', new Date().toISOString())
    .order('published_at', { ascending: false })
    .limit(60);

  const posts = (data ?? []) as unknown as PostWithAuthor[];
  if (posts.length === 0) return [];

  try {
    const { analyticsConfigured, getPathStats } = await import('@/lib/analytics/ga4');
    if (analyticsConfigured) {
      const stats = await getPathStats('7d');
      const bySlug = new Map(stats.filter((s) => s.slug).map((s) => [s.slug!, s.views]));
      const ranked = posts
        .map((post) => ({ post, views: bySlug.get(post.slug) ?? 0 }))
        .filter((r) => r.views > 0)
        .sort((a, b) => b.views - a.views)
        .slice(0, limit);
      if (ranked.length > 0) return ranked;
    }
  } catch {
    // Analytics unavailable — fall through to the stored counter.
  }

  return posts
    .map((post) => ({ post, views: post.view_count }))
    .sort((a, b) => b.views - a.views)
    .slice(0, limit);
}
