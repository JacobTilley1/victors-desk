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

  /* -------------------------------------------------------------- records */
  /*
   * Games whose storage does not decompose into "<prefix><mode>".
   *
   * The `local` strategy below reads the mode off the end of the storage key,
   * which works for the hunting games and the rest. These three do not fit:
   *
   *   block-blitz   bb1_<mode>_<difficulty|date>   mode is in the middle
   *   worm          ms_scores_v1_<mode>_<d>_<a>    mode is in the middle
   *   outlaw        outlaw_scores                 every mode in one array
   *   4th & letters victors-fourth-letters-v1     one ledger, no mode at all
   *
   * Rather than bend the generic parser into something that would quietly
   * mis-read one of them, each gets a small adapter that knows its own shape
   * and returns a plain list of runs. Adding a game to this list is a few
   * lines; getting the generic version subtly wrong is a board that silently
   * ranks "classic_0_1" as a mode.
   *
   * Difficulty is deliberately NOT part of the mode. These games each offer
   * several, and splitting every board by difficulty would turn four modes
   * into sixteen boards. The board therefore ranks a mode's best score at any
   * difficulty, which is what the game pages say it does.
   */
  var ADAPTERS = {
    'block-blitz': function (key, value) {
      var m = /^bb1_([a-z]+)_/.exec(key);
      if (!m || !Array.isArray(value) || !value.length) return null;
      var top = value[0];
      if (!top || typeof top.score !== 'number') return null;
      return { mode: m[1], score: top.score, detail: pick(top, ['lines', 'level']) };
    },

    worm: function (key, value) {
      var m = /^ms_scores_v1_([a-z]+)_/.exec(key);
      if (!m || !Array.isArray(value) || !value.length) return null;
      /* This game's board is not sorted, so find the best rather than assume. */
      var best = null;
      for (var i = 0; i < value.length; i++) {
        if (value[i] && typeof value[i].score === 'number' &&
            (!best || value[i].score > best.score)) best = value[i];
      }
      if (!best) return null;
      return { mode: m[1], score: best.score, detail: pick(best, ['length', 'golden']) };
    },

    'outlaw-showdown': function (key, value) {
      if (key !== 'outlaw_scores' || !Array.isArray(value)) return null;
      /* One array holding every mode; take the best run of each. */
      var best = {};
      for (var i = 0; i < value.length; i++) {
        var r = value[i];
        if (!r || typeof r.score !== 'number' || !r.mode) continue;
        if (!best[r.mode] || r.score > best[r.mode].score) best[r.mode] = r;
      }
      var out = [];
      for (var mode in best) {
        if (!Object.prototype.hasOwnProperty.call(best, mode)) continue;
        out.push({ mode: mode, score: best[mode].score, detail: pick(best[mode], ['stage']) });
      }
      return out.length ? out : null;
    },

    'fourth-and-letters': function (key, value) {
      if (key !== 'victors-fourth-letters-v1' || !value || typeof value !== 'object') return null;
      /*
       * One career ledger covering every mode, so there is no mode to read
       * off the key. The two numbers it does keep become the two boards:
       * `high` is the best score and `best` the longest streak.
       */
      var out = [];
      if (typeof value.high === 'number' && value.high > 0) {
        out.push({
          mode: 'score',
          score: value.high,
          detail: pick(value, ['wins', 'losses']),
        });
      }
      if (typeof value.best === 'number' && value.best > 0) {
        out.push({ mode: 'streak', score: value.best, detail: pick(value, ['wins']) });
      }
      return out.length ? out : null;
    }
  };

  function pick(obj, fields) {
    var d = {};
    for (var i = 0; i < fields.length; i++) {
      var v = obj[fields[i]];
      if (typeof v === 'number' && v > 0) d[fields[i]] = v;
    }
    return d;
  }

  if (SOURCE === 'records' && ADAPTERS[GAME]) {
    var adapt = ADAPTERS[GAME];
    var realSetR = localStorage.setItem.bind(localStorage);
    localStorage.setItem = function (key, value) {
      var result = realSetR(key, value);
      try {
        var got = adapt(String(key), JSON.parse(value));
        if (got) {
          var list = got.length ? got : [got];
          for (var i = 0; i < list.length; i++) {
            submit(list[i].mode, list[i].score, list[i].detail);
          }
        }
      } catch (e) { /* not a board we understand */ }
      return result;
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
