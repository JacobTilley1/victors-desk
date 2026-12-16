import euchre from '@/lib/games/engines/euchre';
import rummy from '@/lib/games/engines/rummy';
import dice from '@/lib/games/engines/dice';
import board from '@/lib/games/engines/board';

/**
 * What the shared room core needs to know about one game.
 *
 * The four Fourth Street engines were written separately and do not agree on
 * much: euchre and rummy hide hands and take a seat in view(), dice hides
 * nothing and takes none, board has no view() at all and numbers its sides
 * +1 and -1 instead of 0 and 1. Rather than edit four engines into a shape
 * they were never written for — and risk the server playing by different
 * rules than the browser — each one gets a thin adapter here and the room
 * logic stays in one place.
 */
export type RoomAdapter = {
  /** How many chairs this room has, given what the host asked for. */
  seats(options: any, kind: string | null): number;
  /** Start a match. `seats` is the filled seat list, bots included. */
  create(seats: Seat[], options: any, kind: string | null): any;
  /** Apply one player action. Throws with a human-readable message. */
  act(state: any, seat: number, action: any): void;
  /** The seat to move next, or null when nobody is on the clock. */
  turn(state: any): number | null;
  /** True when the engine is parked and needs advance() before play resumes. */
  parked(state: any): boolean;
  /** Unpark it (deal the next hand, collect the trick). */
  advance(state: any): void;
  /** The move a computer player would make in this position. */
  ai(state: any, seat: number): any;
  /** Done — no more moves, no more bots. */
  over(state: any): boolean;
  /** What this seat is allowed to know. */
  view(state: any, seat: number): any;
  /** The lobby's player list, in the shape this game's client expects. */
  players(seats: Seat[]): any[];
  /** Whether empty chairs become computer players when the host deals. */
  bots: boolean;
};

export type Seat = { token: string; name: string; bot: boolean; lastSeen: number } | null;

const named = (seats: Seat[]) => seats.map((s) => (s ? { name: s.name, bot: s.bot } : null));

/*
 * Euchre and rummy share a shape: four or more chairs, hidden hands, a turn
 * that can go null between hands, and an advance() to move past a finished
 * trick or hand.
 */
function trickTaking(E: any, fallbackSeats: number): RoomAdapter {
  return {
    seats: (o) => Math.min(6, Math.max(2, Number(o?.count) || fallbackSeats)),
    create: (seats, options) =>
      E.create(
        seats.map((s) => ({ name: s?.name ?? 'Computer', bot: !!s?.bot })),
        options ?? {},
      ),
    act: (g, seat, a) => E.act(g, seat, a),
    turn: (g) => (typeof g.turn === 'number' ? g.turn : null),
    parked: (g) => g.phase === 'trickEnd' || g.phase === 'handEnd',
    advance: (g) => E.advance(g),
    ai: (g, seat) => E.ai(g, seat),
    over: (g) => g.phase === 'gameEnd' || !!g.result?.over,
    view: (g, seat) => E.view(g, seat),
    players: named,
    bots: true,
  };
}

export const ADAPTERS: Record<string, RoomAdapter> = {
  euchre: { ...trickTaking(euchre, 4), seats: () => 4 },

  rummy: trickTaking(rummy, 4),

  dice: {
    seats: (o) => Math.min(6, Math.max(2, Number(o?.count) || 2)),
    create: (seats, options) =>
      dice.create(
        seats.map((s) => ({ name: s?.name ?? 'Computer', bot: !!s?.bot })),
        options ?? {},
      ),
    act: (g, seat, a) => dice.act(g, seat, a),
    turn: (g) => (typeof g.turn === 'number' ? g.turn : null),
    parked: () => false,
    advance: () => {},
    // Dice hides nothing — five dice on a table are five dice on a table —
    // so its ai() and view() read the turn off the state and take no seat.
    ai: (g) => dice.ai(g),
    over: (g) => g.phase === 'end' || g.phase === 'done',
    view: (g) => dice.view(g),
    players: named,
    bots: true,
  },

  board: {
    seats: () => 2,
    create: (_seats, _options, kind) => board.create(kind === 'checkers' ? 'checkers' : 'chess'),
    act: (g, seat, a) => board.act(g, seat, a),
    /*
     * Board numbers its sides +1 and -1 the way chess engines do, so seat 0
     * is the side that moves first and seat 1 is the other.
     */
    turn: (g) => (board.status(g.h).done || g.result ? null : g.h.at(-1).t === 1 ? 0 : 1),
    parked: () => false,
    advance: () => {},
    ai: (g) => board.ai(g.h.at(-1), 'club'),
    over: (g) => !!g.result || board.status(g.h).done,
    // Chess has no hidden information, so the view is the position itself —
    // but a copy of it, because the caller strips its own bookkeeping off
    // the view and that must not reach into the stored state.
    view: (g) => ({ ...g }),
    // Board Club's lobby prints the name straight into the chair, not an object.
    players: (seats) => seats.map((s) => s?.name ?? null),
    // Both chairs must be human before the host can start, so there is
    // nothing for a computer player to fill in.
    bots: false,
  },
};
