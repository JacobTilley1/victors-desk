/*
 * Give Friday Night Legacy an account save.
 *
 *   node scripts/patch-fnl-save-sync.mjs
 *
 * The game ships as a self-contained build that autosaves to localStorage
 * under one key. That is fine for a short arcade score and wrong for a
 * five-episode story: a cleared cache or a different device loses a senior
 * year. This bolts the site's /api/games/saves route onto it.
 *
 * Nothing in the game's own code is edited. The patch does two things:
 *
 *   1. Marks the engine script as non-executing, so it cannot read
 *      localStorage before the cloud save has had a chance to land.
 *   2. Inserts a shim in front of it that pulls the account save down,
 *      writes it into localStorage if it is newer, then starts the engine
 *      by re-inserting the untouched script text.
 *
 * Idempotent: running it twice is a no-op. Re-run it after dropping in a
 * new build of the game.
 */
import fs from 'node:fs';
import path from 'node:path';

const FILE = process.argv[2] || 'public/games/friday-night-legacy/index.html';
const MARK = 'FNL_SAVE_SYNC';

const html = fs.readFileSync(FILE, 'utf8');

if (html.includes(MARK)) {
  console.log('already patched — nothing to do');
  process.exit(0);
}

/* The engine is the script that owns the save key. Find it by that fact
   rather than by position, so a rebuilt game does not silently patch the
   wrong block. */
const scripts = [];
const re = /<script\b([^>]*)>/g;
let m;
while ((m = re.exec(html))) {
  const bodyStart = re.lastIndex;
  const close = html.indexOf('</script>', bodyStart);
  scripts.push({ open: m.index, attrs: m[1], bodyStart, close });
}
const engine = scripts.find((s) => {
  const body = html.slice(s.bodyStart, s.close);
  return body.includes('localStorage') && /const KEY\s*=/.test(body);
});

if (!engine) {
  console.error('could not find the engine script (no localStorage + KEY). Aborting.');
  process.exit(1);
}

const keyMatch = html.slice(engine.bodyStart, engine.close).match(/const KEY\s*=\s*'([^']+)'/);
if (!keyMatch) {
  console.error('could not read the save key. Aborting.');
  process.exit(1);
}
const SAVE_KEY = keyMatch[1];
console.log('save key:', SAVE_KEY);

const shim = `
<script>/* ${MARK} — added by scripts/patch-fnl-save-sync.mjs, not part of the game */
(function () {
  var KEY = ${JSON.stringify(SAVE_KEY)};
  var STAMP = KEY + ':t';
  var GAME = 'friday-night-legacy';
  var SLOT = 'save';
  var API = '/api/games/saves';
  var PULL_TIMEOUT = 2500;

  function localStamp() {
    try { return Number(window.localStorage.getItem(STAMP)) || 0; } catch (e) { return 0; }
  }
  function readLocal() {
    try { return window.localStorage.getItem(KEY); } catch (e) { return null; }
  }

  /* ---- push ----
     The save key is watched rather than hooked. Overriding
     localStorage.setItem looks tidier but is not dependable: some engines
     refuse the assignment on the Storage instance, and patching
     Storage.prototype would reach every other script on the page. Reading
     one key on a timer costs nothing and works everywhere. */
  var lastSeen = readLocal();
  var pushTimer = null, lastPushed = lastSeen;

  function pushNow(value) {
    if (value == null || value === lastPushed) return;
    lastPushed = value;
    if (typeof window.fetch !== 'function') return;
    try {
      window.fetch(API, {
        method: 'PUT',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          game: GAME, key: SLOT,
          value: JSON.stringify({ t: Date.now(), v: value }),
        }),
        keepalive: true,
      }).catch(function () { /* signed out, offline: the local save still stands */ });
    } catch (e) { /* ignore */ }
  }

  function check(immediate) {
    var now = readLocal();
    if (now === lastSeen) return;
    lastSeen = now;
    try { rawSet(STAMP, String(Date.now())); } catch (e) { /* ignore */ }
    clearTimeout(pushTimer);
    /* A scene transition can write several times in a second, so settle
       first unless the tab is going away. */
    if (immediate) pushNow(now);
    else pushTimer = setTimeout(function () { pushNow(readLocal()); }, 1200);
  }

  var rawSet = window.localStorage.setItem.bind(window.localStorage);
  setInterval(check, 1000);
  window.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden') check(true);
  });
  window.addEventListener('pagehide', function () { check(true); });

  /* ---- pull ----
     Only overwrite the local save when the account copy is genuinely newer.
     A stale cloud save must never clobber progress made offline. */
  function applyPull(payload) {
    if (!payload) return;
    var parsed;
    try { parsed = JSON.parse(payload); } catch (e) { return; }
    if (!parsed || typeof parsed.v !== 'string') return;
    var cloudT = Number(parsed.t) || 0;
    var local = readLocal();
    if (local && cloudT <= localStamp()) return;
    try {
      rawSet(KEY, parsed.v);
      rawSet(STAMP, String(cloudT));
      lastPushed = parsed.v;
      lastSeen = parsed.v;
    } catch (e) { /* ignore */ }
  }

  function boot() {
    var node = document.getElementById('fnl-engine');
    if (!node) return;
    var real = document.createElement('script');
    real.text = node.textContent;
    node.parentNode.insertBefore(real, node.nextSibling);
  }

  var started = false;
  function startOnce() { if (!started) { started = true; boot(); } }

  if (typeof window.fetch !== 'function') { startOnce(); return; }

  /* Never let a slow or failing API keep the game from starting. */
  setTimeout(startOnce, PULL_TIMEOUT);

  window.fetch(API + '?game=' + GAME + '&key=' + SLOT)
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (d) { if (d && d.value) applyPull(d.value); })
    .catch(function () { /* signed out or offline */ })
    .then(startOnce, startOnce);
})();
</script>
`;

/* mark the engine inert, then put the shim in front of it */
const before = html.slice(0, engine.open);
const openTag = `<script id="fnl-engine" type="text/fnl-boot">`;
const body = html.slice(engine.bodyStart, engine.close);
const after = html.slice(engine.close);

const out = before + shim + openTag + body + after;
fs.writeFileSync(FILE, out);

console.log(`patched ${path.basename(FILE)}: engine deferred, sync shim inserted`);
console.log(`  ${(html.length / 1024).toFixed(0)}KB -> ${(out.length / 1024).toFixed(0)}KB`);
