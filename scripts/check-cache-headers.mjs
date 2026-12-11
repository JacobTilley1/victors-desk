/*
 * Ask the live site whether its pages are actually cached.
 *
 *   node scripts/check-cache-headers.mjs
 *   node scripts/check-cache-headers.mjs https://victors-desk-git-foo.vercel.app
 *
 * Why this exists alongside check-static-routes.mjs.
 *
 * The static check reads source and guesses. It is useful and it is also
 * limited: it cannot tell which export of a mixed-purpose lib module a route
 * called, and an earlier, broader version of it flagged 19 routes of which
 * nearly all were fine. Meanwhile the thing everyone actually cares about is
 * observable in one header, from outside, with no analysis at all:
 *
 *   cache-control: public, max-age=0, must-revalidate   -> cached at the edge
 *   cache-control: private, no-cache, no-store          -> rebuilt every hit
 *
 * A page in the second state is re-rendered from the database and shipped
 * from the function to the edge on every single request, crawlers included.
 * That is the Fast Origin Transfer bill.
 *
 * Two requests per URL: the first may legitimately MISS on a cold page, the
 * second should HIT. `private, no-store` on either pass is the failure, and
 * it does not depend on cache warmth at all.
 *
 * Not part of `npm run build` — it needs a deployed site, so it is a
 * post-deploy check. Run it after anything that touches rendering.
 */
const ORIGIN = (process.argv[2] || 'https://www.victorsdesk.com').replace(/\/$/, '');

/*
 * One URL per route shape that matters, static segments and dynamic ones
 * side by side. The pairing is the point: /history/coaches and
 * /history/coaches/<slug> are the same data and the same component style,
 * and for weeks the first was cached and the second was not.
 */
const PAGES = [
  ['/', 'home'],
  ['/history/football', 'hub, static segment'],
  ['/history/coaches', 'index, static segment'],
  ['/history/coaches/bo-schembechler', 'coach, dynamic segment'],
  ['/history/all-americans', 'index, static segment'],
  ['/history/all-americans/denard-robinson', 'person, dynamic segment'],
  ['/history/quarterbacks/brian-griese', 'person, dynamic segment'],
  ['/history/seasons', 'hub, dynamic segment'],
  ['/history/seasons/1997', 'season, dynamic segment'],
  ['/history/results', 'index, static segment'],
  ['/history/results/1955-ohio-state', 'game, dynamic segment'],
  ['/history/results/vs/usc', 'series, dynamic segment'],
  ['/pro/nfl', 'league hub'],
  ['/pro/jj-mccarthy', 'player, dynamic segment'],
  ['/games/campus-hoops', 'game page'],
];

/* Genuinely per-viewer, so `private` is correct and expected. */
const EXPECTED_DYNAMIC = new Set(['/blog', '/forum', '/account', '/admin']);

async function probe(path) {
  const r = await fetch(ORIGIN + path, { redirect: 'follow' });
  const body = await r.text();
  return {
    status: r.status,
    cc: r.headers.get('cache-control') || '',
    vercel: r.headers.get('x-vercel-cache') || '-',
    matched: r.headers.get('x-matched-path') || '',
    kb: Math.round(body.length / 1024),
  };
}

const bad = [];
/*
 * Kept apart from `bad` on purpose. A request that never arrived says nothing
 * about caching, and the first version of this script reported "15 routes are
 * re-rendered on every request" when the real answer was "no network" — a
 * diagnostic that points at the wrong thing is worse than none.
 */
const unreachable = [];
let totalKb = 0;

console.log(`\n${ORIGIN}\n`);
console.log(
  `${'route'.padEnd(42)} ${'size'.padStart(6)}  ${'pass 1'.padEnd(12)} ${'pass 2'.padEnd(12)} cacheable`,
);
console.log('-'.repeat(96));

for (const [path, note] of PAGES) {
  let a;
  let b;
  try {
    a = await probe(path);
    b = await probe(path);
  } catch (err) {
    console.log(`${path.padEnd(42)} ${'—'.padStart(6)}  unreachable: ${err.message}`);
    unreachable.push({ path, why: err.message });
    continue;
  }

  if (a.status >= 400) {
    console.log(`${path.padEnd(42)} ${'—'.padStart(6)}  HTTP ${a.status}`);
    bad.push({ path, why: `HTTP ${a.status}` });
    continue;
  }

  const cacheable = a.cc.startsWith('public');
  totalKb += a.kb;

  console.log(
    `${path.padEnd(42)} ${`${a.kb}KB`.padStart(6)}  ${a.vercel.padEnd(12)} ${b.vercel.padEnd(12)} ${
      cacheable ? 'yes' : 'NO  <-- rebuilt every request'
    }   ${note}`,
  );

  if (!cacheable && !EXPECTED_DYNAMIC.has(path)) {
    bad.push({
      path,
      why: `cache-control: ${a.cc}`,
      matched: a.matched,
      kb: a.kb,
    });
  }
}

console.log('-'.repeat(96));
console.log(`${PAGES.length} routes probed, ${totalKb} KB of HTML in total\n`);

if (unreachable.length === PAGES.length) {
  console.error(`Could not reach ${ORIGIN} at all — nothing was measured.

This says nothing about caching. Check the host is right and that the machine
running this has network access; it will not work from a sandbox with an
allowlist that excludes the site.
`);
  process.exit(2);
}

if (unreachable.length) {
  console.error(`${unreachable.length} route(s) could not be reached (not a caching verdict):\n`);
  for (const o of unreachable) console.error(`  ${o.path}\n    ${o.why}`);
  console.error('');
}

if (bad.length) {
  console.error(`${bad.length} route(s) are re-rendered on every request:\n`);
  for (const o of bad) {
    console.error(`  ${o.path}${o.matched ? `   (${o.matched})` : ''}`);
    console.error(`    ${o.why}${o.kb ? ` — ${o.kb} KB from the origin, every hit` : ''}`);
  }
  console.error(`
Most likely one of:

  - the route has a dynamic segment and no generateStaticParams, so Next
    renders it on demand and never writes a cache entry (lib/static-params.ts)
  - something in its render reads cookies: getProfile(), cookies(), headers(),
    or the server Supabase client (scripts/check-static-routes.mjs)
  - the page declares searchParams, which opts it out even for the bare URL
`);
  process.exit(1);
}

console.log('Every route above is served from the edge.\n');
