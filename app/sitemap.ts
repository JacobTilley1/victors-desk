import type { MetadataRoute } from 'next';
import { createPublicClient } from '@/lib/supabase/public';
import { SITE_URL } from '@/lib/constants';
import { getAllHistoryEntryPaths } from '@/lib/history';
import { getAllProPlayerPaths } from '@/lib/pro';
import { GAMES } from '@/lib/games/catalog';
import { getAllCoachPaths } from '@/lib/coaches';
import { getAllResultPaths } from '@/lib/results';
import { getHoopsCoachPaths, getHoopsResultPaths, getHoopsSeasons } from '@/lib/basketball';
import { getAllPeoplePaths, PEOPLE_DIRECTORIES } from '@/lib/people';

// Rebuild the sitemap at most once an hour.
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const supabase = createPublicClient();

  const [
    posts, categories, threads, authors, historyEntries, proPlayers, coaches, results,
    hoopsSeasons, hoopsResults, hoopsCoaches, people,
  ] = await Promise.all([
    supabase
      .from('posts')
      .select('slug, updated_at, published_at')
      .eq('status', 'published')
      .lte('published_at', new Date().toISOString())
      .order('published_at', { ascending: false })
      .limit(5000),
    supabase.from('forum_categories').select('slug').order('sort_order'),
    supabase
      .from('forum_threads')
      .select('id, last_activity_at')
      .eq('is_hidden', false)
      .order('last_activity_at', { ascending: false })
      .limit(5000),
    supabase
      .from('profiles')
      .select('id')
      .in('role', ['author', 'admin'])
      .eq('is_banned', false),
    getAllHistoryEntryPaths(),
    getAllProPlayerPaths(),
    getAllCoachPaths(),
    getAllResultPaths(),
    getHoopsSeasons(),
    getHoopsResultPaths(),
    getHoopsCoachPaths(),
    getAllPeoplePaths(),
  ]);

  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`,           lastModified: now, changeFrequency: 'daily',   priority: 1 },
    { url: `${SITE_URL}/blog`,       lastModified: now, changeFrequency: 'daily',   priority: 0.9 },
    { url: `${SITE_URL}/forum`,      lastModified: now, changeFrequency: 'hourly',  priority: 0.8 },
    { url: `${SITE_URL}/authors`,    lastModified: now, changeFrequency: 'weekly',  priority: 0.5 },
    { url: `${SITE_URL}/history`,    lastModified: now, changeFrequency: 'weekly',  priority: 0.9 },
    { url: `${SITE_URL}/history/football`,       lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${SITE_URL}/history/seasons`,        lastModified: now, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${SITE_URL}/history/the-game`,       lastModified: now, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${SITE_URL}/history/michigan-state`, lastModified: now, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${SITE_URL}/history/coaches`,        lastModified: now, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${SITE_URL}/history/results`,        lastModified: now, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${SITE_URL}/history/all-americans`,  lastModified: now, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${SITE_URL}/history/quarterbacks`,   lastModified: now, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${SITE_URL}/history/running-backs`,  lastModified: now, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${SITE_URL}/history/defensive-backs`,   lastModified: now, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${SITE_URL}/history/offensive-linemen`, lastModified: now, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${SITE_URL}/history/basketball`,          lastModified: now, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${SITE_URL}/history/basketball/seasons`,  lastModified: now, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${SITE_URL}/history/basketball/results`,  lastModified: now, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${SITE_URL}/history/basketball/coaches`,  lastModified: now, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${SITE_URL}/pro`,        lastModified: now, changeFrequency: 'weekly',  priority: 0.8 },
    { url: `${SITE_URL}/pro/nfl`,    lastModified: now, changeFrequency: 'weekly',  priority: 0.8 },
    { url: `${SITE_URL}/pro/nba`,    lastModified: now, changeFrequency: 'weekly',  priority: 0.8 },
    { url: `${SITE_URL}/games`,      lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
    // Straight off the catalogue, so a new cabinet cannot be left out of here.
    ...GAMES.filter((g) => g.kind !== 'daily').map((g) => ({
      url: `${SITE_URL}/games/${g.slug}`,
      lastModified: now,
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    })),
    // The daily game itself, not the archive — individual puzzle pages are
    // noindex on purpose, since hundreds of near-identical game screens are
    // exactly the thin-content pattern to stay away from.
    { url: `${SITE_URL}/games/guess-the-wolverine`, lastModified: now, changeFrequency: 'daily', priority: 0.8 },
    { url: `${SITE_URL}/games/leaderboard`, lastModified: now, changeFrequency: 'daily', priority: 0.6 },
    { url: `${SITE_URL}/about`,      lastModified: now, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${SITE_URL}/contact`,    lastModified: now, changeFrequency: 'yearly',  priority: 0.4 },
    { url: `${SITE_URL}/guidelines`, lastModified: now, changeFrequency: 'yearly',  priority: 0.3 },
    { url: `${SITE_URL}/privacy`,    lastModified: now, changeFrequency: 'yearly',  priority: 0.2 },
  ];

  /*
   * Sport filter views (/blog?team=…) are deliberately NOT listed.
   * They declare /blog as their canonical, so submitting them tells Google to
   * index pages that immediately disclaim themselves — which Search Console
   * reports as "Duplicate without user-selected canonical". They stay
   * crawlable via on-page links; they just don't belong in the sitemap.
   */

  const postRoutes: MetadataRoute.Sitemap = (posts.data ?? []).map(
    (p: { slug: string; updated_at: string; published_at: string | null }) => ({
      url: `${SITE_URL}/blog/${p.slug}`,
      lastModified: new Date(p.updated_at ?? p.published_at ?? now),
      changeFrequency: 'weekly' as const,
      priority: 0.9,
    })
  );

  const categoryRoutes: MetadataRoute.Sitemap = (categories.data ?? []).map(
    (c: { slug: string }) => ({
      url: `${SITE_URL}/forum/${c.slug}`,
      lastModified: now,
      changeFrequency: 'daily' as const,
      priority: 0.6,
    })
  );

  const threadRoutes: MetadataRoute.Sitemap = (threads.data ?? []).map(
    (t: { id: string; last_activity_at: string }) => ({
      url: `${SITE_URL}/forum/thread/${t.id}`,
      lastModified: new Date(t.last_activity_at ?? now),
      changeFrequency: 'weekly' as const,
      priority: 0.5,
    })
  );

  const authorRoutes: MetadataRoute.Sitemap = (authors.data ?? []).map(
    (a: { id: string }) => ({
      url: `${SITE_URL}/authors/${a.id}`,
      lastModified: now,
      changeFrequency: 'weekly' as const,
      priority: 0.4,
    })
  );

  const proRoutes: MetadataRoute.Sitemap = proPlayers.map((p) => ({
    url: `${SITE_URL}/pro/${p.slug}`,
    lastModified: new Date(p.updated_at ?? now),
    changeFrequency: 'weekly' as const,
    priority: 0.7,
  }));

  const gameRoutes: MetadataRoute.Sitemap = results.games.map((g) => ({
    url: `${SITE_URL}/history/results/${g.slug}`,
    lastModified: new Date(g.updated_at ?? now),
    changeFrequency: 'yearly' as const,
    priority: 0.7,
  }));

  // Series pages are the ones worth pushing — "michigan vs ohio state all
  // time" is a query with real, permanent volume.
  const seriesRoutes: MetadataRoute.Sitemap = results.opponents.map((slug) => ({
    url: `${SITE_URL}/history/results/vs/${slug}`,
    lastModified: now,
    changeFrequency: 'monthly' as const,
    priority: 0.8,
  }));

  const coachRoutes: MetadataRoute.Sitemap = coaches.map((c) => ({
    url: `${SITE_URL}/history/coaches/${c.slug}`,
    lastModified: new Date(c.updated_at ?? now),
    changeFrequency: 'monthly' as const,
    priority: 0.7,
  }));

  const historyRoutes: MetadataRoute.Sitemap = historyEntries.map((h) => ({
    url: `${SITE_URL}/history/${h.slug}/${h.year}`,
    lastModified: new Date(h.updatedAt ?? now),
    changeFrequency: 'yearly' as const,
    priority: 0.7,
  }));

  /* Basketball. Same shape as the football blocks above, under
     /history/basketball — see migration 018 for why the two sports share the
     tables but not the URLs. */
  const hoopsSeasonRoutes: MetadataRoute.Sitemap = hoopsSeasons.entries.map((e) => ({
    url: `${SITE_URL}/history/basketball/seasons/${e.year}`,
    lastModified: new Date(e.updated_at ?? now),
    changeFrequency: 'yearly' as const,
    priority: 0.8,
  }));

  const hoopsGameRoutes: MetadataRoute.Sitemap = hoopsResults.games.map((g) => ({
    url: `${SITE_URL}/history/basketball/results/${g.slug}`,
    lastModified: new Date(g.updated_at ?? now),
    changeFrequency: 'yearly' as const,
    priority: 0.7,
  }));

  const hoopsSeriesRoutes: MetadataRoute.Sitemap = hoopsResults.opponents.map((slug) => ({
    url: `${SITE_URL}/history/basketball/results/vs/${slug}`,
    lastModified: now,
    changeFrequency: 'monthly' as const,
    priority: 0.8,
  }));

  const hoopsCoachRoutes: MetadataRoute.Sitemap = hoopsCoaches.map((c) => ({
    url: `${SITE_URL}/history/basketball/coaches/${c.slug}`,
    lastModified: new Date(c.updated_at ?? now),
    changeFrequency: 'monthly' as const,
    priority: 0.7,
  }));

  /* The All-Americans and the starting quarterbacks. The roots live in
     staticRoutes above; these are the per-person pages, and the URL comes from
     PEOPLE_DIRECTORIES so a renamed directory cannot leave a stale path here. */
  const peopleRoutes: MetadataRoute.Sitemap = people.map((p) => ({
    url: `${SITE_URL}${PEOPLE_DIRECTORIES[p.kind].root}/${p.slug}`,
    lastModified: new Date(p.updated_at ?? now),
    changeFrequency: 'monthly' as const,
    priority: 0.7,
  }));

  return [
    ...staticRoutes,
    ...peopleRoutes,
    ...historyRoutes,
    ...hoopsSeasonRoutes,
    ...hoopsGameRoutes,
    ...hoopsSeriesRoutes,
    ...hoopsCoachRoutes,
    ...gameRoutes,
    ...seriesRoutes,
    ...coachRoutes,
    ...proRoutes,
    ...postRoutes,
    ...categoryRoutes,
    ...threadRoutes,
    ...authorRoutes,
  ];
}
