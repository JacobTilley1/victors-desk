/**
 * The arcade catalogue.
 *
 * One place describing every game, shared by /games, the home page and the
 * structured data, so adding a game is a single entry rather than three.
 *
 * `thumb` is a 1020x680 PNG in /public/games/thumbs. The arcade games use
 * real captures from the games themselves; the interface games have drawn
 * marquee art, because there is no canvas to screenshot.
 */

export type GameKind = 'arcade' | 'career' | 'daily' | 'idle' | 'story';

export type Game = {
  slug: string;
  name: string;
  kicker: string;
  blurb: string;
  /** the short line printed on the cabinet, under the title */
  tagline: string;
  kind: GameKind;
  /** shown as a filter chip and on the cabinet */
  labels: string[];
  twoPlayer?: boolean;
  /** a career sim keeps a save rather than a high score */
  savesCareer?: boolean;
  /**
   * Newest first in this list. This sets the order of the grid and which four
   * appear on the home page — but NOT the featured cabinet, which is pinned
   * below.
   */
  added: string;
  /**
   * True pixel art, blown up by a whole number, so the browser must not
   * smooth it. The painted title cards are ordinary raster art and look
   * wrong with nearest-neighbour scaling, so they opt out.
   */
  smoothArt?: boolean;
};

export const KIND_LABEL: Record<GameKind, string> = {
  arcade: 'Arcade',
  career: 'Career sim',
  daily: 'Daily',
  idle: 'Idle',
  story: 'Story',
};

export const GAMES: Game[] = [
  {
    slug: 'andys-nightmares',
    smoothArt: true,
    name: "Andy's Nightmares",
    kicker: 'Five nights of horror',
    tagline: 'Stay awake until six.',
    blurb:
      "October 1987. Andy has sleep paralysis, and tonight he could move. Four things come for him — the door, the window, the closet, under the bed — and each one wants something different: hold still for one, stare at another, knock in time for the third. Five nights, and a diary that gets worse.",
    kind: 'arcade',
    labels: ['Horror', 'Survival'],
    savesCareer: true,
    added: '2026-12-15',
  },
  {
    slug: 'wolverine-quest-2',
    smoothArt: true,
    name: 'Wolverine Quest 2: Worldwide',
    kicker: 'Story-driven pixel platformer',
    tagline: 'Someone has stolen Saturday. Go and get it back.',
    blurb:
      'The stadium clock has stopped and the band cannot make a sound. Winston follows a compass with eight empty sockets across New York, Mexico, China, Japan, the UK, the Amazon, Egypt and Greece — 48 courses, a guardian at the end of each world, sixteen original tracks, and an eight-chapter story about what the thief actually wanted.',
    kind: 'arcade',
    labels: ['Michigan', 'Platformer'],
    /* Completion-based like the first, so no leaderboard entry. */
    savesCareer: true,
    added: '2026-12-15',
  },
  {
    slug: 'wolverine-quest',
    smoothArt: true,
    name: 'Wolverine Quest',
    kicker: 'Pixel-art platformer',
    tagline: 'Worlds to cross, one jump at a time.',
    blurb:
      'Twenty-five courses across five worlds, and the exit does not open until you have collected every football on the level. Progress is kept course by course, so an unfinished one waits exactly where you left it.',
    kind: 'arcade',
    labels: ['Michigan', 'Platformer'],
    /* Completion-based, like Maize Dash: no score, so no leaderboard entry. */
    savesCareer: true,
    added: '2026-12-13',
  },
  {
    slug: 'outlaw-showdown',
    smoothArt: true,
    name: 'Outlaw Showdown',
    kicker: 'Western shooting gallery',
    tagline: 'Six shots. Not everyone is an outlaw.',
    blurb:
      'Outlaws break from windows and cover on a countdown, and the townsfolk with their hands up are not targets. Six locations from Main Street to a Midnight Showdown, a revolver that holds six, and four difficulties up to High Noon.',
    kind: 'arcade',
    labels: ['Western', 'Reflex'],
    added: '2026-12-13',
  },
  {
    slug: 'block-blitz',
    smoothArt: true,
    name: 'Block Blitz',
    kicker: 'Falling-block puzzle',
    tagline: 'Stack it. Clear it. Survive it.',
    blurb:
      'Five ways to play the falling-block puzzle: an endless Marathon that keeps speeding up, a 40-line Sprint against the clock, a two-minute Blitz for points, a Pressure mode that pushes garbage up from below, and a Daily everyone shares.',
    kind: 'arcade',
    labels: ['Puzzle'],
    added: '2026-12-13',
  },
  {
    slug: 'worm',
    smoothArt: true,
    name: 'Worm',
    kicker: 'Snake, five ways',
    tagline: 'The longer you get, the smaller the field.',
    blurb:
      'Grow the worm and try not to meet yourself. Solid walls in Classic, wrap-around edges in Open Field, fixed barriers in Obstacle Course, a 120-second Two-Minute Drill, and a Daily on the same field for everyone.',
    kind: 'arcade',
    labels: ['Puzzle', 'Reflex'],
    added: '2026-12-13',
  },
  {
    slug: 'maize-dash-10',
    /* A resampled capture of the title screen, not integer-scaled pixel art. */
    smoothArt: true,
    name: 'Maize Dash',
    kicker: 'One-button rhythm platformer',
    tagline: 'One button. No brakes. No checkpoints.',
    blurb:
      'Ten courses cut to an original soundtrack, each with its own mechanic — gaps, gravity flips, orbs, tunnels — and each at three speeds. No checkpoints, so every attempt runs the whole course. Thirty clears and ninety footballs if you want all of it.',
    kind: 'arcade',
    labels: ['Michigan', 'Rhythm'],
    /*
     * Deliberately absent from lib/games/scores-shared.ts. This game keeps
     * best progress per level rather than a score, so it has nothing to put
     * on a board that ranks a single run — see the note on its route.
     */
    savesCareer: true,
    added: '2026-12-13',
  },
  {
    slug: 'saturday-speedway-300',
    /* A resampled capture of the title screen, not integer-scaled pixel art. */
    smoothArt: true,
    name: 'Saturday Speedway',
    kicker: 'Retro racing arcade',
    tagline: 'Race to game day. 300 MPH.',
    blurb:
      'Dodge traffic and road hazards on the way to kickoff, collecting footballs as the speed climbs toward 300 MPH. Five miles in, a fifth lane opens. Four cars, three modes, and one crash ends it in Classic.',
    kind: 'arcade',
    labels: ['Michigan', 'Retro'],
    added: '2026-12-13',
  },
  {
    slug: 'end-zone-invaders',
    /* A resampled capture of the title screen, not integer-scaled pixel art. */
    smoothArt: true,
    name: 'End Zone Invaders',
    kicker: 'Retro formation shooter',
    tagline: 'Hold the line. They are not slowing down.',
    blurb:
      'Rival formations advance on your end zone and you throw footballs through them to hold the line. Collect upgrades, fill the meter for a blitz, and pick the stadium you start in. Three lives in Classic, one in Rival Rush.',
    kind: 'arcade',
    labels: ['Michigan', 'Retro'],
    added: '2026-12-13',
  },
  {
    slug: 'stadium-climb',
    /* A resampled capture of the title screen, not integer-scaled pixel art. */
    smoothArt: true,
    name: 'Stadium Climb',
    kicker: 'Climbing arcade',
    tagline: "It's fourth and goal. Start climbing.",
    blurb:
      'Scale the stadium while footballs roll down at you, grab a winged helmet for nine seconds of power play, and get past the furious wolverine at the top to take the championship trophy. Four stadiums, three lives, one way up.',
    kind: 'arcade',
    labels: ['Michigan', 'Retro'],
    added: '2026-12-12',
  },
  {
    slug: 'crossing-blue-gameday',
    /* A resampled capture of the title screen, not integer-scaled pixel art. */
    smoothArt: true,
    name: 'Crossing Blue',
    kicker: 'Gameday crossing arcade',
    tagline: 'One frog. Five lanes. A river full of trouble.',
    blurb:
      'Hop five lanes of rival game-day traffic, then ride the logs and turtles down the Huron and reach all five end zones before kickoff. Watch the amber shells — a turtle about to dive looks exactly like one that is not.',
    kind: 'arcade',
    labels: ['Michigan', 'Retro'],
    added: '2026-12-12',
  },
  {
    slug: 'maize-maze-rivals',
    /* A resampled capture of the title screen, not integer-scaled pixel art. */
    smoothArt: true,
    name: 'Maize Maze',
    kicker: 'Maze chase arcade',
    tagline: 'A wolverine. Four rivals. One way out.',
    blurb:
      'Clear every maize kernel before the rivals corner you. Grab a golden football and the chase reverses for a few seconds. Four Ann Arbor mazes, four rivals who each hunt differently, and a daily seed everyone shares.',
    kind: 'arcade',
    labels: ['Maze', 'Michigan'],
    added: '2026-12-12',
  },
  {
    slug: 'wing-country',
    /* A capture of the title screen, resampled — not integer-scaled pixel
       art, so it must not get nearest-neighbour scaling. */
    smoothArt: true,
    name: 'Wing Country',
    kicker: 'Retro duck hunting game',
    tagline: 'Two ducks a flight. Three shots.',
    blurb:
      'The duck companion to Buck Country. Two birds a flight and three shots to take them, with a streak worth up to five times and golden ducks worth 1,500. Eight wetlands, four modes — and whatever you do, do not shoot the wolverine.',
    kind: 'arcade',
    labels: ['Hunting', 'Outdoors'],
    added: '2026-12-12',
  },
  {
    slug: 'buck-country-wilderness',
    /* The thumb is a capture of the title screen — painted raster art, so it
       must not be scaled with nearest-neighbour like the pixel cabinets. */
    smoothArt: true,
    name: 'Buck Country: Wilderness',
    kicker: 'Retro deer hunting game',
    tagline: 'Spot the antlers. Does are off-limits.',
    blurb:
      'A deer hunting game: click the bucks before they reach the treeline, and leave the does alone. Three shots a reload, a streak that pays up to five times, and brush and trunks that stop a bad shot. Sixteen hunting grounds, four modes and eleven trophies.',
    kind: 'arcade',
    labels: ['Hunting', 'Outdoors'],
    added: '2026-12-12',
  },
  {
    slug: 'campus-hoops',
    smoothArt: true,
    name: 'Campus Hoops',
    kicker: 'College basketball recruiting sim',
    tagline: 'All 365 Division I schools. One class at a time.',
    blurb:
      'Pick any real college basketball program — all 365 of them, in all 32 conferences — and recruit. Sign a class, play the season, win the league and get into the bracket. The basketball companion to Saturday Recruiting.',
    kind: 'career',
    labels: ['Basketball'],
    savesCareer: true,
    added: '2026-12-09',
  },
  {
    slug: 'saturday-recruiting',
    smoothArt: true,
    name: 'Saturday Recruiting',
    kicker: 'College football recruiting sim',
    tagline: '138 real programs. One signing class at a time.',
    blurb:
      'Pick any real college football program and recruit. Make offers, land a class, play the season, chase a national title — the quick version of Gridiron Dynasty, built to be finished in an afternoon rather than a month.',
    kind: 'career',
    labels: ['Football'],
    savesCareer: true,
    added: '2026-12-09',
  },
  {
    slug: 'friday-night-legacy',
    smoothArt: true,
    name: 'Friday Night Legacy',
    kicker: 'A Westvale story',
    tagline: 'One senior year.',
    blurb:
      'A choice-driven pixel-art story about Mason Reed\u2019s senior season at Westvale High. Five episodes, 193 scenes, and a cast that remembers what you said. Nothing resets.',
    kind: 'story',
    labels: ['Narrative', 'Football'],
    savesCareer: true,
    added: '2026-12-06',
  },
  {
    slug: 'fourth-and-long',
    name: 'Fourth and Long',
    kicker: 'Pro football trivia',
    tagline: 'Five hundred questions.',
    blurb:
      'Five hundred questions on the NFL, from the rule book to the record book. Survive on one life, beat a two-minute clock, or take a quick ten. Four answers, no hints.',
    kind: 'arcade',
    labels: ['Trivia', 'NFL'],
    added: '2026-11-27',
  },
  {
    slug: 'top-shelf',
    name: 'Top Shelf',
    kicker: 'Retro breakaway shootout',
    tagline: 'Cut late. Pick your corner.',
    blurb:
      'Skate in alone and cut late to drag the goalie the wrong way — but a hard cut costs you the shot. Then three presses for the corner. Seven goaltenders and four modes.',
    kind: 'arcade',
    labels: ['Hockey'],
    twoPlayer: true,
    added: '2026-11-23',
  },
  {
    slug: 'upper-deck',
    name: 'Upper Deck',
    kicker: 'Retro home run derby',
    tagline: 'Find the pitch. Let it go.',
    blurb:
      'Put the hitting sight where you think it is going, load up as he winds, and let go as it reaches the plate. Seven pitchers, five pitches and a real count.',
    kind: 'arcade',
    labels: ['Baseball'],
    twoPlayer: true,
    added: '2026-11-23',
  },
  {
    slug: 'keepers-nightmare',
    name: "Keeper's Nightmare",
    kicker: 'Retro penalty shootout',
    tagline: 'He is reading you.',
    blurb:
      'Beat seven keepers, from Sunday League to Legend. He reads where you aim and remembers your habits, and from the third one on the sight refuses to hold still.',
    kind: 'arcade',
    labels: ['Soccer'],
    twoPlayer: true,
    added: '2026-11-22',
  },
  {
    slug: 'split-the-uprights',
    name: 'Split the Uprights',
    kicker: 'Retro field goal arcade',
    tagline: 'Aim. Power. Notch.',
    blurb:
      'Three presses and a kick. Real wind, rain and snow, and an endless gauntlet that pushes you back three yards every time you make one.',
    kind: 'arcade',
    labels: ['Football'],
    added: '2026-11-22',
  },
  {
    slug: 'gridiron-dynasty',
    smoothArt: true,
    name: 'Gridiron Dynasty',
    kicker: 'College football coach sim',
    tagline: '120 programs. One job to keep.',
    blurb:
      'Real FBS programs across ten conferences. Build a depth chart, work the portal, win the league and get into a twelve-team playoff — or get run out of town trying.',
    kind: 'career',
    labels: ['Football'],
    savesCareer: true,
    added: '2026-11-21',
  },
  {
    slug: 'sports-empire',
    smoothArt: true,
    name: 'Sports Empire',
    kicker: 'Idle sports tycoon',
    tagline: 'Lemonade stand to the Olympics.',
    blurb:
      'Start with a concession stand at little league and finish owning the Olympics. Twelve sports, seventy upgrades, fifty achievements and a rebirth system.',
    kind: 'idle',
    labels: ['Tycoon'],
    savesCareer: true,
    added: '2026-11-21',
  },
  {
    slug: 'hardwood-dynasty',
    smoothArt: true,
    name: 'Hardwood Dynasty',
    kicker: 'College basketball coach sim',
    tagline: 'Build a program. Win a title.',
    blurb:
      'Take a job, build a roster, recruit, survive the carousel and chase a title. A full coaching career, one season at a time.',
    kind: 'career',
    labels: ['Basketball'],
    savesCareer: true,
    added: '2026-11-18',
  },
  {
    slug: 'guess-the-wolverine',
    name: 'Guess the Wolverine',
    kicker: 'New player every day at 5 a.m.',
    tagline: 'Six guesses. One Wolverine.',
    blurb:
      'Six guesses to name the Michigan player. Every guess tells you how close you are on position, era, jersey number and home state.',
    kind: 'daily',
    labels: ['Puzzle'],
    added: '2026-10-02',
  },
];

/**
 * The game in the big cabinet at the top of /games.
 *
 * Pinned by slug, not by position. It used to be `GAMES[0]`, which meant the
 * feature changed every time a game was added — whatever shipped last took
 * the slot whether or not it was the right thing to lead with. Friday Night
 * Legacy is the one to put in front of a first-time visitor: it is the
 * longest, the most distinctive, and the only one that rewards coming back
 * rather than beating a score.
 *
 * To feature something else, change this one line. New games still go to the
 * top of GAMES above and lead the grid and the home-page strip; they simply
 * no longer displace the cabinet.
 */
export const FEATURED_SLUG = 'friday-night-legacy';

export const FEATURED = (() => {
  const hit = GAMES.find((g) => g.slug === FEATURED_SLUG);
  /* Fail the build rather than the page: a typo here would otherwise render
     an empty cabinet on the busiest page in the arcade. */
  if (!hit) throw new Error(`FEATURED_SLUG "${FEATURED_SLUG}" is not in GAMES`);
  return hit;
})();

export const thumbFor = (slug: string) => `/games/thumbs/${slug}.png`;

/** every chip offered above the grid, in the order they are shown */
export function filterChips() {
  const kinds = Array.from(new Set(GAMES.map((g) => g.kind)));
  const chips: { id: string; label: string; count: number }[] = [
    { id: 'all', label: 'All games', count: GAMES.length },
  ];
  for (const k of kinds) {
    chips.push({
      id: k,
      label: KIND_LABEL[k],
      count: GAMES.filter((g) => g.kind === k).length,
    });
  }
  const twoP = GAMES.filter((g) => g.twoPlayer).length;
  if (twoP) chips.push({ id: '2p', label: 'Two player', count: twoP });
  return chips;
}
