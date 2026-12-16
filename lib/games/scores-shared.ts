/**
 * What the global leaderboard ranks, and the limits it will accept.
 *
 * Shared by the submit route and the board page so the two cannot drift —
 * a mode the page draws but the API rejects is a run that silently vanishes.
 *
 * The mode ids are not invented here. Each game already keeps a `BEST` object
 * in its own HTML keyed by mode, and those keys are what the submit bridge
 * sends, so they are copied from the games verbatim. Where a game's save key
 * differs from its catalogue slug — fourth-and-long saves under 'nfl-trivia'
 * — the slug is what the board uses, and the bridge sends the slug.
 *
 * Two-player modes are left out on purpose. top-shelf's `shootout`,
 * upper-deck's `duel` and keepers-nightmare's `shootout` record `played`
 * rather than a score, and a result that depends on who was sitting next to
 * you is not a thing to rank globally. So is Free Hunt in the two hunting
 * games: you choose the location, so two runs are not the same test.
 */

export type ScoreMode = {
  id: string;
  label: string;
  /** one line of context under the mode name */
  note: string;
  /**
   * The point past which a submission is refused.
   *
   * These are "nobody could have done this" ceilings, not "best possible"
   * ones. Picking a tight cap would mean quietly throwing away the genuine
   * record the first time somebody has a great run, which is worse than
   * letting an inflated number through for an admin to hide. Tune downward
   * once there are real scores to look at.
   */
  cap: number;
};

export type ScoreGame = {
  /** catalogue slug — also the URL and the thumbnail name */
  slug: string;
  name: string;
  /** what the number means, for the column header */
  unit: string;
  modes: ScoreMode[];
};

export const SCORE_GAMES: ScoreGame[] = [
  /*
   * Block Blitz, Worm and Outlaw Showdown each offer several difficulties.
   * Their boards rank a mode's best score at ANY difficulty rather than
   * splitting each mode four ways — four modes times four difficulties would
   * be sixteen boards for one game, and nobody reads sixteen boards. Said
   * plainly on each game's page so the ranking is not misread.
   */
  {
    slug: 'block-blitz',
    name: 'Block Blitz',
    unit: 'Score',
    modes: [
      { id: 'marathon', label: 'Marathon', note: 'Endless stack, rising speed', cap: 50_000_000 },
      { id: 'ultra', label: 'Two-Minute Blitz', note: 'Most points in 120 seconds', cap: 20_000_000 },
      { id: 'pressure', label: 'Pressure', note: 'Garbage rising from below', cap: 50_000_000 },
      { id: 'daily', label: 'Daily Challenge', note: 'The same pieces for everyone', cap: 50_000_000 },
    ],
  },
  {
    slug: 'worm',
    name: 'Worm',
    unit: 'Score',
    modes: [
      { id: 'classic', label: 'Classic', note: 'Solid walls, endless growth', cap: 10_000_000 },
      { id: 'wrap', label: 'Open Field', note: 'Wrap through the edges', cap: 10_000_000 },
      { id: 'maze', label: 'Obstacle Course', note: 'Fixed defensive barriers', cap: 10_000_000 },
      { id: 'sprint', label: 'Two-Minute Drill', note: '120 seconds against the clock', cap: 10_000_000 },
      { id: 'daily', label: 'Daily Challenge', note: 'The same field for everyone', cap: 10_000_000 },
    ],
  },
  {
    slug: 'outlaw-showdown',
    name: 'Outlaw Showdown',
    unit: 'Score',
    modes: [
      { id: 'classic', label: 'Classic', note: 'Three lives, duel after duel', cap: 10_000_000 },
      { id: 'endless', label: 'Endless', note: 'One life, no second draw', cap: 10_000_000 },
      { id: 'daily', label: 'Daily Duel', note: 'The same outlaws for everyone', cap: 10_000_000 },
    ],
  },
  /*
   * The only game here with no practice mode — all three of its modes are
   * the same test, so all three are ranked.
   */
  {
    slug: 'saturday-speedway-300',
    name: 'Saturday Speedway',
    unit: 'Score',
    modes: [
      { id: 'classic', label: 'Classic', note: 'One crash ends the run', cap: 10_000_000 },
      { id: 'tour', label: 'Road Trip', note: 'Three chances', cap: 10_000_000 },
      { id: 'daily', label: 'Daily Drive', note: 'The same route for everyone', cap: 10_000_000 },
    ],
  },
  {
    slug: 'end-zone-invaders',
    name: 'End Zone Invaders',
    unit: 'Score',
    modes: [
      { id: 'classic', label: 'Classic', note: 'Three lives, unlimited drives', cap: 10_000_000 },
      { id: 'rush', label: 'Rival Rush', note: 'One life, faster rivals', cap: 10_000_000 },
      { id: 'daily', label: 'Daily Drive', note: 'The same seed for everyone', cap: 10_000_000 },
    ],
  },
  {
    slug: 'stadium-climb',
    name: 'Stadium Climb',
    unit: 'Score',
    modes: [
      { id: 'classic', label: 'Classic', note: 'Three lives, the full tour', cap: 10_000_000 },
      { id: 'rush', label: 'Rival Rush', note: 'One life, faster hazards', cap: 10_000_000 },
      { id: 'daily', label: 'Daily Drive', note: 'The same seed for everyone', cap: 10_000_000 },
    ],
  },
  {
    slug: 'crossing-blue-gameday',
    name: 'Crossing Blue',
    unit: 'Score',
    modes: [
      { id: 'classic', label: 'Classic', note: 'Three lives, four game-day crossings', cap: 10_000_000 },
      { id: 'rush', label: 'Rush Hour', note: 'Heavier traffic, less room', cap: 10_000_000 },
      { id: 'daily', label: 'Daily Challenge', note: 'The same starting layout for everyone', cap: 10_000_000 },
    ],
  },
  {
    /*
     * Fourth & Letters keeps one career ledger rather than a score per mode:
     * `high` is the best score and `best` the longest streak, both across
     * every mode. So it gets two boards for the two things it actually
     * records, instead of three mode boards it would have to invent.
     */
    slug: 'fourth-and-letters',
    name: 'Fourth & Letters',
    unit: 'Score',
    modes: [
      { id: 'score', label: 'High score', note: 'Best single score, any mode', cap: 500_000 },
      { id: 'streak', label: 'Best streak', note: 'Longest run of solved possessions', cap: 5_000 },
    ],
  },
  {
    slug: 'maize-maze-rivals',
    name: 'Maize Maze',
    unit: 'Score',
    modes: [
      { id: 'classic', label: 'Classic', note: 'Three lives, endless rounds', cap: 10_000_000 },
      { id: 'rush', label: 'Rival Rush', note: 'One life, faster rivals', cap: 10_000_000 },
      { id: 'daily', label: 'Daily Challenge', note: 'The same maze seed for everyone', cap: 10_000_000 },
    ],
  },
  {
    slug: 'buck-country-wilderness',
    name: 'Buck Country: Wilderness',
    unit: 'Score',
    modes: [
      { id: 'classic', label: 'Classic', note: 'Eight hunts and two bonus stages', cap: 5_000_000 },
      { id: 'daily', label: 'Daily', note: 'The same tour for everyone that day', cap: 5_000_000 },
      { id: 'endless', label: 'Endless', note: 'One escape or one doe ends it', cap: 20_000_000 },
    ],
  },
  {
    slug: 'wing-country',
    name: 'Wing Country',
    unit: 'Score',
    modes: [
      { id: 'classic', label: 'Classic Hunt', note: 'Ten rounds, escalating', cap: 5_000_000 },
      { id: 'daily', label: 'Daily Challenge', note: 'The same hunt for everyone that day', cap: 5_000_000 },
      { id: 'endless', label: 'Endless', note: 'One escaped duck ends it', cap: 20_000_000 },
    ],
  },
  {
    slug: 'fourth-and-long',
    name: 'Fourth and Long',
    unit: 'Score',
    modes: [
      { id: 'sudden', label: 'Sudden death', note: 'One life, no second chances', cap: 2_000_000 },
      { id: 'drill', label: 'Two-minute drill', note: 'As many as the clock allows', cap: 2_000_000 },
      { id: 'ten', label: 'Quick ten', note: 'Ten questions, best run', cap: 500_000 },
    ],
  },
  {
    slug: 'top-shelf',
    name: 'Top Shelf',
    unit: 'Score',
    modes: [
      { id: 'gauntlet', label: 'Gauntlet', note: 'Seven goaltenders, rising', cap: 2_000_000 },
      { id: 'lives', label: 'Lives', note: 'Three misses and out', cap: 2_000_000 },
      { id: 'rush', label: 'Rush', note: 'Against the clock', cap: 2_000_000 },
    ],
  },
  {
    slug: 'upper-deck',
    name: 'Upper Deck',
    unit: 'Score',
    modes: [
      { id: 'derby', label: 'Home run derby', note: 'Ten outs', cap: 2_000_000 },
      { id: 'gauntlet', label: 'Gauntlet', note: 'Seven pitchers, rising', cap: 2_000_000 },
      { id: 'rush', label: 'Rush', note: 'Against the clock', cap: 2_000_000 },
    ],
  },
  {
    slug: 'keepers-nightmare',
    name: "Keeper's Nightmare",
    unit: 'Score',
    modes: [
      { id: 'gauntlet', label: 'Gauntlet', note: 'Seven keepers, Sunday League to Legend', cap: 2_000_000 },
      { id: 'lives', label: 'Lives', note: 'Three saves against you and out', cap: 2_000_000 },
      { id: 'rush', label: 'Rush', note: 'Against the clock', cap: 2_000_000 },
    ],
  },
  {
    slug: 'split-the-uprights',
    name: 'Split the Uprights',
    unit: 'Score',
    modes: [
      { id: 'gauntlet', label: 'Gauntlet', note: 'Three yards further every make', cap: 2_000_000 },
      { id: 'lives', label: 'Lives', note: 'Three misses and out', cap: 2_000_000 },
      { id: 'rush', label: 'Rush', note: 'Against the clock', cap: 2_000_000 },
    ],
  },
];

/** Look up a game and mode, or null if the pair is not rankable. */
export function findScoreMode(game: string, mode: string) {
  const g = SCORE_GAMES.find((x) => x.slug === game);
  if (!g) return null;
  const m = g.modes.find((x) => x.id === mode);
  if (!m) return null;
  return { game: g, mode: m };
}

/** `detail` is free-form from the game; keep it small and printable. */
export function cleanDetail(raw: unknown): Record<string, number | string> | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const out: Record<string, number | string> = {};
  let n = 0;
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (n >= 6) break;
    if (!/^[a-z][a-z0-9_]{0,20}$/i.test(k)) continue;
    if (typeof v === 'number' && Number.isFinite(v)) out[k] = Math.trunc(v);
    else if (typeof v === 'string' && v.length <= 40) out[k] = v;
    else continue;
    n += 1;
  }
  return n ? out : null;
}
