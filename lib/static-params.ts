/**
 * Shared budget for `generateStaticParams`.
 *
 * The reason this file exists, because it is not obvious from the Next docs:
 *
 * A route with a dynamic segment and NO `generateStaticParams` is rendered on
 * demand and **never cached**. `export const revalidate` does nothing to it —
 * there is no static copy for Next to revalidate. Measured on the live site
 * before this was added, every one of these came back
 * `cache-control: private, no-cache, no-store` with `x-vercel-cache: MISS` on
 * every request, while the static-segment routes beside them
 * (`/history/football`, `/history/coaches`) returned `public` and HIT:
 *
 *   /history/coaches                  CACHEABLE  PRERENDER  130 KB
 *   /history/coaches/bo-schembechler  dynamic    MISS        60 KB
 *   /history/all-americans            CACHEABLE  PRERENDER  383 KB
 *   /history/all-americans/denard-…   dynamic    MISS        67 KB
 *
 * So roughly 2,400 archive pages were re-rendered from the database, run
 * through the cross-linker and shipped 37-170 KB from the function to the
 * edge, on every single hit — crawlers included. That is the Fast Origin
 * Transfer bill, and it grew as the archive grew.
 *
 * Merely *having* `generateStaticParams` is what fixes it: paths it does not
 * list are still generated on their first request, but they are then written
 * to the ISR cache and served from the edge afterwards. The list only decides
 * who pays for that first render — a visitor, or the build.
 *
 * Hence a budget rather than "return everything". The saving is identical
 * either way; what a bigger list buys is that nobody, including the first
 * crawler, ever waits on a cold page. What it costs is build minutes, and a
 * build that fails takes the whole deploy with it. So the busiest pages are
 * prerendered and the long tail warms itself on first visit.
 *
 * Raise PRERENDER_LIMIT if deploys are comfortable and you would rather have
 * every page warm from the first second.
 */
export const PRERENDER_LIMIT = 300;

/**
 * The first `limit` entries, as the params shape Next wants.
 *
 * Pass the list already in priority order — most recent, most read — because
 * the tail is what gets dropped.
 */
export function cap<T>(items: T[], limit = PRERENDER_LIMIT) {
  return items.slice(0, limit);
}

/**
 * Game slugs lead with the season ("2023-ohio-state"), so sorting them in
 * reverse puts the modern era, which is what people actually search for, at
 * the front of the budget.
 */
export function newestFirst(slugs: { slug: string }[]) {
  return [...slugs].sort((a, b) => b.slug.localeCompare(a.slug));
}
