/*
 * Posts finished runs to the global leaderboard.
 *
 * One file for all seven score games, because the alternative was editing
 * seven sets of game logic and then owning those edits forever. Nothing in
 * here knows how any game works; it watches the two places a game already
 * writes a score and forwards what it sees.
 *
 *   data-mode="saves"  the five games that already sync to an account. They
 *                      PUT their whole BEST object to /api/games/saves under
 *                      the key "best"; this reads it on the way past.
 *   data-mode="local"  Buck Country and Wing Country, which keep boards in
 *                      localStorage under <prefix><modeid>. Hooks setItem.
 *
 * Signed out, the first POST comes back 401 and the bridge switches itself
 * off for the session. That is the normal case, not an error: the games are
 * all playable without an account and keep local scores regardless.
 *
 * Fails silently by design. A leaderboard that cannot be reached must never
 * stop someone finishing a game.
 */
(function () {
  'use strict';

  var el = document.currentScript;
  if (!el) return;

  var GAME = el.getAttribute('data-game') || '';
  var SOURCE = el.getAttribute('data-source') || '';
  var PREFIX = el.getAttribute('data-prefix') || '';
  var API = '/api/games/scores';

  if (!GAME || typeof fetch !== 'function') return;

  /* Modes the board does not rank — don't generate traffic for them. */
  var SKIP = { practice: 1, shootout: 1, duel: 1, free: 1 };

  var off = false;            // flipped on 401: signed out, stop asking
  var sent = {};              // mode -> highest score already posted

  function submit(mode, score, detail) {
    if (off || !mode || SKIP[mode]) return;
    if (typeof score !== 'number' || !isFinite(score) || score <= 0) return;
    score = Math.trunc(score);

    /* Only ever send an improvement. The games rewrite their whole board on
       every run, so without this a session would re-post the same best
       after each attempt. */
    if (sent[mode] !== undefined && sent[mode] >= score) return;
    sent[mode] = score;

    try {
      fetch(API, {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ game: GAME, mode: mode, score: score, detail: detail || null })
      }).then(function (r) {
        if (r.status === 401) off = true;
      }).catch(function () { /* offline is fine */ });
    } catch (e) { /* nothing here is worth throwing over */ }
  }

  /* ---------------------------------------------------------------- saves */
  /*
   * The five account-synced games PUT { game, key, value } where `value` is
   * the serialised BEST object: { mode: { score, streak, ... }, ... }.
   * Wrapping fetch means this works without knowing when a run ends.
   */
  if (SOURCE === 'saves') {
    var realFetch = window.fetch;
    window.fetch = function (input, init) {
      try {
        var url = typeof input === 'string' ? input : (input && input.url) || '';
        if (url.indexOf('/api/games/saves') !== -1 && init && init.method === 'PUT') {
          var body = JSON.parse(init.body);
          if (body && body.key === 'best' && typeof body.value === 'string') {
            var best = JSON.parse(body.value);
            for (var mode in best) {
              if (!Object.prototype.hasOwnProperty.call(best, mode)) continue;
              var row = best[mode];
              if (!row || typeof row !== 'object') continue;
              var detail = {};
              for (var k in row) {
                if (k !== 'score' && typeof row[k] === 'number' && row[k] > 0) detail[k] = row[k];
              }
              submit(mode, row.score, detail);
            }
          }
        }
      } catch (e) { /* a save we cannot parse is not ours to worry about */ }
      return realFetch.apply(this, arguments);
    };
  }

  /* ---------------------------------------------------------------- local */
  /*
   * Buck Country and Wing Country write '<prefix><mode>' holding an array of
   * runs sorted best first. The top entry after a write is the mode's best.
   */
  if (SOURCE === 'local' && PREFIX) {
    var realSet = localStorage.setItem.bind(localStorage);
    localStorage.setItem = function (key, value) {
      var result = realSet(key, value);
      try {
        if (typeof key === 'string' && key.indexOf(PREFIX) === 0) {
          var mode = key.slice(PREFIX.length);
          var arr = JSON.parse(value);
          if (Array.isArray(arr) && arr.length && arr[0] && typeof arr[0].score === 'number') {
            var top = arr[0];
            var detail = {};
            /* What the local-board games record beside the score: wave and
               shots in Buck Country, round in Wing Country, level in Maize
               Maze, miles in Saturday Speedway. Anything a game does not keep is simply absent. */
            ['wave', 'round', 'level', 'miles', 'hits', 'shots'].forEach(function (f) {
              if (typeof top[f] === 'number' && top[f] > 0) detail[f] = top[f];
            });
            submit(mode, top.score, detail);
          }
        }
      } catch (e) { /* not a board we understand */ }
      return result;
    };
  }
})();
