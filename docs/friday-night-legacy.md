# Friday Night Legacy

A choice-driven story game, dropped in as a prebuilt folder rather than
authored here. Everything below is about hosting it; the game's own code is
untouched.

## Where it lives

```
public/games/friday-night-legacy/
  index.html      the build, with the save shim patched in
  assets/         49 images, relative paths, no external requests
app/games/friday-night-legacy/page.tsx
```

## The path collision, and why index.html is spelled out

The route `/games/friday-night-legacy` and the static folder
`public/games/friday-night-legacy/` share a prefix. Next redirects a bare
trailing slash back to the route, so an iframe pointed at
`/games/friday-night-legacy/` would have loaded the page inside itself.

Both the iframe and the full-screen link therefore name `index.html`
explicitly. **Do not shorten them.**

## Account saving

The game ships saving to one localStorage key and nothing else. For a
five-episode story that is too fragile — a cleared cache loses a senior year.
`scripts/patch-fnl-save-sync.mjs` adds a shim that syncs that key with
`/api/games/saves` under game `friday-night-legacy`, slot `save`.

How it works:

- The engine script is marked `type="text/fnl-boot"` so it cannot read
  localStorage before the account save has had a chance to arrive.
- The shim pulls the account copy, applies it **only if newer** than the
  local one, then starts the engine by re-inserting the untouched script.
- It watches the save key on a one-second timer and pushes changes up,
  debounced, plus a final flush when the tab is hidden or closed.
- Signed out, offline, or with the API down, the game boots anyway and keeps
  saving locally. A 2.5-second timeout guarantees it starts regardless.

The watcher polls rather than overriding `localStorage.setItem`. The override
is tidier but not dependable: some engines refuse the assignment on the
Storage instance, and patching `Storage.prototype` would reach every other
script on the page.

## Updating to a new build

1. Replace `index.html` and `assets/` with the new build.
2. `node scripts/patch-fnl-save-sync.mjs`
3. `node scripts/test-fnl-save-sync.mjs`

The patch finds the engine by looking for the script that defines the save
key, not by position, so a rebuild will not silently patch the wrong block.
It refuses to run twice and aborts rather than guessing if it can't find the
key.

## Saves are not shared with the other games

Everything else on the site stores a small `best` object. This stores a whole
story state under slot `save`. They don't collide — different game name.
