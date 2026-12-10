/*
 * Fails the build if a public page reads cookies during its render.
 *
 *   node scripts/check-static-routes.mjs
 *
 * Why this exists.
 *
 * One `cookies()` call in a Server Component opts that whole route out of
 * static rendering. In app/layout.tsx it opted out EVERY route on the site:
 * nothing could be cached, so every request — readers, crawlers and Next's
 * own link prefetches — re-rendered the page at the origin and shipped the
 * whole document, 60 to 550 KB of it, from the function to the edge. Vercel
 * bills that as Fast Origin Transfer, and it came to about $30 in a month
 * before anyone noticed, because nothing about the site looked wrong.
 *
 * It is an invisible regression: add `await getProfile()` to a page to draw
 * one admin link, and the page still works perfectly while quietly costing
 * money. So it is checked rather than remembered, the same way
 * check-client-imports.mjs checks the mistake that once failed a deploy.
 *
 * Routes that are genuinely per-viewer are listed in ALLOWED below. Those
 * SHOULD be dynamic — they are private pages, and nobody crawls them.
 */
import fs from 'node:fs';
import path from 'node:path';

const APP = 'app';

/* Pages that are per-viewer by nature and are meant to be dynamic. */
const ALLOWED = new Set([
  'app/account/page.tsx',
  'app/admin/page.tsx',
  'app/dashboard/page.tsx',
  'app/dashboard/analytics/page.tsx',
  'app/login/page.tsx',
  'app/write/page.tsx',
  'app/history/attended/page.tsx',
  'app/history/coaches/manage/page.tsx',
  'app/history/results/manage/page.tsx',
  'app/history/[slug]/edit/page.tsx',
  'app/pro/manage/page.tsx',
  /* The forum is a signed-in space: every thread shows per-viewer state. */
  'app/forum/page.tsx',
  'app/forum/[category]/page.tsx',
  'app/forum/thread/[id]/page.tsx',
  /* Articles show the author their own draft. */
  'app/blog/[slug]/page.tsx',
  /*
   * The daily puzzle. These are force-dynamic so that today's game is never
   * served from yesterday's cache, and the individual puzzle pages are
   * noindex anyway (see the note in app/sitemap.ts), so crawlers do not
   * multiply them. Worth revisiting: /[date] is keyed by date in the URL and
   * could be fully static, and the archive could run on a revalidate — only
   * the bare /games/guess-the-wolverine genuinely needs to be fresh.
   */
  'app/games/guess-the-wolverine/page.tsx',
  'app/games/guess-the-wolverine/[date]/page.tsx',
  'app/games/guess-the-wolverine/archive/page.tsx',
]);

/* What makes a render dynamic. */
const COOKIE_READERS = [
  { pattern: /\bgetProfile\s*\(/, why: 'getProfile() reaches cookies()' },
  { pattern: /\bcookies\s*\(\s*\)/, why: 'cookies() from next/headers' },
  { pattern: /\bheaders\s*\(\s*\)/, why: 'headers() from next/headers' },
  { pattern: /from '@\/lib\/supabase\/server'/, why: "the server Supabase client reads cookies" },
  { pattern: /force-dynamic/, why: "it declares dynamic = 'force-dynamic'" },
];

function walk(dir) {
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) {
      /* Route handlers under app/api are allowed to be dynamic: they are the
         replacement for reading cookies in a page. */
      if (p.replace(/\\/g, '/') === 'app/api') continue;
      out.push(...walk(p));
    } else if (/^(page|layout)\.tsx$/.test(e.name)) {
      out.push(p.replace(/\\/g, '/'));
    }
  }
  return out;
}

const offenders = [];
for (const file of walk(APP).sort()) {
  if (ALLOWED.has(file)) continue;
  const src = fs.readFileSync(file, 'utf8');
  /* Comments explain the rule in several of these files; don't match those. */
  const code = src
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/(^|[^:])\/\/[^\n]*/g, '$1')
    .replace(/\{\/\*[\s\S]*?\*\/\}/g, '');

  for (const { pattern, why } of COOKIE_READERS) {
    if (pattern.test(code)) offenders.push({ file, why });
  }
}

const checked = walk(APP).length;
if (offenders.length) {
  console.error(`\n${offenders.length} public route(s) cannot be statically rendered:\n`);
  for (const o of offenders) console.error(`  ${o.file}\n    ${o.why}`);
  console.error(`
Each of these re-renders at the origin on every request and sends the whole
document to the edge, which is what ran up the Fast Origin Transfer bill.

Fix it by moving the per-viewer part into a client component that fetches its
own state — see components/admin-only.tsx and lib/use-profile.ts — or, if the
page really is private, add it to ALLOWED in this script with a reason.
`);
  process.exit(1);
}

console.log(`${checked} routes checked, ${ALLOWED.size} allowed to be dynamic, none leaking`);
