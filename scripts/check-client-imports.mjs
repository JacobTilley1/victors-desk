/*
 * Fail if a client component can reach server-only code.
 *
 *   node scripts/check-client-imports.mjs
 *
 * A file marked 'use client' is bundled for the browser, and so is
 * everything it imports, transitively. If any of that reaches next/headers
 * or lib/supabase/server, `next build` fails with
 *
 *   You're importing a component that needs next/headers
 *
 * which is a webpack error, not a type error — so `tsc --noEmit` passes and
 * the first thing that notices is the deploy. This walks the same graph and
 * says so in a second, naming the chain rather than one file.
 *
 * The fix is always the same shape: move the pure helpers the component
 * actually wanted into a *-shared.ts with no server imports, the way
 * lib/history-shared.ts and lib/attendance-shared.ts already do.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const SOURCE_DIRS = ['app', 'components', 'lib'];
const EXTS = ['.ts', '.tsx', '.js', '.jsx'];

/** Modules that must never end up in a browser bundle. */
const SERVER_ONLY = [/^next\/headers$/, /^server-only$/];
const SERVER_ONLY_LOCAL = ['lib/supabase/server'];

/* ------------------------------------------------------------- the files */
function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (e.name === 'node_modules' || e.name.startsWith('.')) continue;
      walk(full, out);
    } else if (EXTS.includes(path.extname(e.name))) {
      out.push(full);
    }
  }
  return out;
}

const files = SOURCE_DIRS
  .filter((d) => fs.existsSync(path.join(ROOT, d)))
  .flatMap((d) => walk(path.join(ROOT, d)));

/* ----------------------------------------------------------- the imports */
const importsOf = new Map();
const isClient = new Set();
const sourceOf = new Map();

for (const file of files) {
  const src = fs.readFileSync(file, 'utf8');
  sourceOf.set(file, src);
  /* The directive has to be the first statement, so looking at the head of
     the file is enough and avoids matching the word in a comment. */
  if (/^\s*(['"])use client\1/.test(src)) isClient.add(file);

  /*
   * `import type` and `export type` are erased before bundling, so they
   * cannot drag anything into the browser. Counting them produced a false
   * positive on arcade-grid.tsx, which takes only a type from a module that
   * does touch the server — and has always built fine.
   *
   * A mixed import — `import { seatLine, type GameLine }` — still counts,
   * because the value binding is real.
   */
  const specs = [
    ...src.matchAll(/^\s*import\s+(?!type\s)[^'"]*['"]([^'"]+)['"]/gm),
    ...src.matchAll(/^\s*export\s+(?!type\s)[^'"]*from\s*['"]([^'"]+)['"]/gm),
    ...src.matchAll(/\bimport\(\s*['"]([^'"]+)['"]\s*\)/g),
  ].map((m) => m[1]);
  importsOf.set(file, specs);
}

/** "@/lib/x" and "./x" to a file on disk; bare package names stay as they are. */
function resolve(spec, from) {
  let base;
  if (spec.startsWith('@/')) base = path.join(ROOT, spec.slice(2));
  else if (spec.startsWith('.')) base = path.resolve(path.dirname(from), spec);
  else return null;

  for (const ext of ['', ...EXTS, ...EXTS.map((e) => `/index${e}`)]) {
    const candidate = base + ext;
    if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) return candidate;
  }
  return null;
}

const rel = (f) => path.relative(ROOT, f).replace(/\\/g, '/');

/* --------------------------------------------------------------- the walk */
function offendingChain(entry) {
  const seen = new Set();
  const stack = [[entry, [entry]]];

  while (stack.length) {
    const [file, chain] = stack.pop();
    if (seen.has(file)) continue;
    seen.add(file);

    for (const spec of importsOf.get(file) ?? []) {
      if (SERVER_ONLY.some((re) => re.test(spec))) return [...chain, spec];

      const target = resolve(spec, file);
      if (!target) continue;
      if (SERVER_ONLY_LOCAL.some((s) => rel(target).startsWith(s))) {
        return [...chain, target];
      }
      /* A server action is allowed: 'use server' files are never bundled
         for the browser, they become a network call. */
      if (/^\s*(['"])use server\1/.test(sourceOf.get(target) ?? '')) continue;
      stack.push([target, [...chain, target]]);
    }
  }
  return null;
}

const problems = [];
for (const entry of isClient) {
  const chain = offendingChain(entry);
  if (chain) problems.push(chain);
}

if (problems.length === 0) {
  console.log(`${isClient.size} client components checked, none reach server-only code`);
  process.exit(0);
}

console.error(`${problems.length} client component(s) reach server-only code:\n`);
for (const chain of problems) {
  console.error('  ' + chain.map((f) => (f.startsWith('/') ? rel(f) : f)).join('\n    -> '));
  console.error('');
}
console.error(
  'Move the pure helpers into a *-shared.ts with no server imports and import\n' +
  'them from there — see lib/attendance-shared.ts.',
);
process.exit(1);
