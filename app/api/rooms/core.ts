import { randomUUID } from 'crypto';
import { NextResponse } from 'next/server';
import { createServiceClient } from '@/lib/supabase/service';
import { ADAPTERS, type RoomAdapter, type Seat } from './adapters';

/**
 * The private table behind the four Fourth Street games.
 *
 * All four browsers speak the same small protocol — POST /api/<game>/<op>
 * with JSON — so there is one implementation here and four thin routes that
 * name their game. The ops:
 *
 *   create  { name, options?, kind?, room? }  open a table, take seat 0
 *   join    { name, room }                    sit down at an open chair
 *   seat    { room, token, seat }             move to a different open chair
 *   start   { room, token }                   deal; empty chairs become bots
 *   action  { room, token, action }           play a move
 *   state   { room, token }                   what changed since last time
 *   leave   { room, token }                   stand up
 *
 * Every reply is the same object: the room, this caller's seat, whether they
 * are the host, the chair list, a revision number, and — once the match has
 * started — `game`, which is this seat's view and nobody else's.
 *
 * The server holds the match because that is the only way the hand stays
 * secret. If the browser held it, "don't look at the other hands" would be a
 * request rather than a fact.
 */

export const ROOM_HOURS = 6;

/* No 0/O/1/I — these get read aloud over a table or a phone call. */
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function makeCode() {
  let out = '';
  for (let i = 0; i < 6; i++) out += ALPHABET[Math.floor(Math.random() * ALPHABET.length)];
  return out;
}

const BOT_NAMES = ['Dot', 'Hal', 'Rosie', 'Mack', 'Pip'];

/* A bot may take at most one turn per poll, and no faster than this. Without
 * it three computer players would empty their hands between two frames and
 * the human would watch a finished trick appear from nowhere. */
const BOT_PACE_MS = 650;

/* A player who stops polling has closed the tab. Their chair opens up so the
 * table is not stuck waiting on somebody who left. */
const SEAT_IDLE_MS = 45_000;

type Room = {
  code: string;
  game: string;
  kind: string | null;
  options: any;
  seats: Seat[];
  state: any;
  rev: number;
  host_token: string;
};

const bad = (message: string, status = 400) => NextResponse.json({ error: message }, { status });

const clean = (s: unknown, max: number) =>
  String(s ?? '')
    .replace(/[\u0000-\u001f\u007f]/g, '')
    .trim()
    .slice(0, max);

/**
 * Run the table forward as far as it will go on its own: collect finished
 * tricks, deal the next hand, and let computer players take their turn.
 *
 * Called on every op, including `state`. That is what gives bots their pace
 * — a serverless function cannot sit and wait between moves, so instead each
 * poll that arrives after BOT_PACE_MS moves the game on by one step. The
 * polling was going to happen anyway; this makes it do something useful.
 *
 * Returns true if anything changed.
 */
function pump(room: Room, adapter: RoomAdapter, now: number): boolean {
  if (!room.state || adapter.over(room.state)) return false;

  let moved = false;
  let guard = 0;

  while (guard++ < 40) {
    if (adapter.over(room.state)) break;

    if (adapter.parked(room.state)) {
      const due = (room.state.__botAt ?? 0) <= now;
      if (!due) break;
      adapter.advance(room.state);
      room.state.__botAt = now + BOT_PACE_MS;
      moved = true;
      continue;
    }

    const turn = adapter.turn(room.state);
    if (turn === null) break;

    const chair = room.seats[turn];
    const isBot = !chair || chair.bot;
    if (!isBot) break;

    if ((room.state.__botAt ?? 0) > now) break;

    const move = adapter.ai(room.state, turn);
    if (!move) break;
    try {
      adapter.act(room.state, turn, move);
    } catch {
      /* A bot that cannot find a legal move must not wedge the table. Park
       * it and let the humans carry on; better a stuck computer player than
       * a 500 on every poll from every seat. */
      break;
    }
    room.state.__botAt = now + BOT_PACE_MS;
    moved = true;
  }

  return moved;
}

/** Everything the client gets back, for every op. */
function reply(room: Room, adapter: RoomAdapter, seat: number, token: string) {
  const body: Record<string, unknown> = {
    room: room.code,
    token,
    seat,
    host: token === room.host_token,
    kind: room.kind,
    players: adapter.players(room.seats),
    rev: room.rev,
  };
  if (room.state) {
    const view = adapter.view(room.state, seat);
    /* The pacing timestamp is bookkeeping, not part of the game. Sending it
     * would make `rev` look like it moved when it had not. */
    if (view && typeof view === 'object') delete (view as any).__botAt;
    body.game = view;
  }
  return NextResponse.json(body);
}

export async function handleRoomOp(game: string, op: string, body: any) {
  const adapter = ADAPTERS[game];
  if (!adapter) return bad('Unknown game.', 404);

  const db = createServiceClient();
  if (!db) {
    return bad(
      'Online play is not switched on for this site yet. Solo and pass-and-play still work.',
      503,
    );
  }

  const now = Date.now();
  const code = clean(body?.room, 6).toUpperCase();
  const token = clean(body?.token, 64);
  const name = clean(body?.name, 24) || 'Guest';

  /* ---------------------------------------------------------------- create */
  if (op === 'create') {
    /* One prune in twenty keeps the table tidy without a cron job and
     * without paying for a delete on every single request. */
    if (Math.random() < 0.05) await db.rpc('prune_game_rooms');

    const kind = game === 'board' ? (clean(body?.kind, 12) === 'checkers' ? 'checkers' : 'chess') : null;
    const options = typeof body?.options === 'object' && body.options ? body.options : {};
    const count = adapter.seats(options, kind);

    const hostToken = randomUUID();
    const seats: Seat[] = Array.from({ length: count }, () => null);
    seats[0] = { token: hostToken, name, bot: false, lastSeen: now };

    /* Codes are short enough to collide eventually, so insert and retry
     * rather than check-then-write, which would race. */
    for (let attempt = 0; attempt < 6; attempt++) {
      const room: Room = {
        code: makeCode(),
        game,
        kind,
        options,
        seats,
        state: null,
        rev: 1,
        host_token: hostToken,
      };
      const { error } = await db.from('game_rooms').insert({
        code: room.code,
        game,
        kind,
        options,
        seats,
        state: null,
        rev: 1,
        host_token: hostToken,
        expires_at: new Date(now + ROOM_HOURS * 3600_000).toISOString(),
      });
      if (!error) return reply(room, adapter, 0, hostToken);
      if (error.code !== '23505') return bad('Could not open a table. Try again.', 500);
    }
    return bad('Could not open a table. Try again.', 500);
  }

  /* Everything else needs a room. */
  if (!/^[A-Z0-9]{6}$/.test(code)) return bad('Enter the six character room code.');

  const { data, error } = await db.from('game_rooms').select('*').eq('code', code).maybeSingle();
  if (error) return bad('Could not reach the table.', 500);
  if (!data) return bad('No table with that code. It may have been closed.', 404);
  if (data.game !== game) return bad('That code belongs to a different game.', 409);

  const room: Room = {
    code: data.code,
    game: data.game,
    kind: data.kind,
    options: data.options ?? {},
    seats: (data.seats ?? []) as Seat[],
    state: data.state,
    rev: data.rev ?? 0,
    host_token: data.host_token,
  };

  /* Open up chairs whose player stopped polling. Not while a match is in
   * progress — walking away mid-hand should not hand your cards to someone
   * else; it just means a computer plays for you. */
  if (!room.state) {
    for (let i = 0; i < room.seats.length; i++) {
      const chair = room.seats[i];
      if (chair && !chair.bot && now - chair.lastSeen > SEAT_IDLE_MS && chair.token !== room.host_token) {
        room.seats[i] = null;
        room.rev++;
      }
    }
  }

  let seat = room.seats.findIndex((s) => s && s.token === token);

  /* ------------------------------------------------------------------ join */
  if (op === 'join') {
    if (seat < 0) {
      if (room.state) return bad('That match has already started.', 409);
      const open = room.seats.findIndex((s) => !s);
      if (open < 0) return bad('Every chair at that table is taken.', 409);
      seat = open;
      const mine = randomUUID();
      room.seats[open] = { token: mine, name, bot: false, lastSeen: now };
      room.rev++;
      await save(db, room, now);
      return reply(room, adapter, seat, mine);
    }
    /* Already seated — a refresh, most likely. Hand back the same chair. */
  }

  if (seat < 0) return bad('You are not at this table any more.', 403);

  const chair = room.seats[seat]!;
  /* Read the old timestamp before overwriting it — the decision further down
   * about whether a quiet poll is worth a database write depends on it. */
  const idleFor = now - chair.lastSeen;
  chair.lastSeen = now;
  let changed = false;

  /* ------------------------------------------------------------------ seat */
  if (op === 'seat') {
    if (room.state) return bad('The match has started.', 409);
    const want = Number(body?.seat);
    if (!Number.isInteger(want) || want < 0 || want >= room.seats.length) return bad('No such chair.');
    if (room.seats[want]) return bad('Somebody is sitting there.', 409);
    room.seats[want] = chair;
    room.seats[seat] = null;
    seat = want;
    changed = true;
  }

  /* ----------------------------------------------------------------- start */
  if (op === 'start') {
    if (token !== room.host_token) return bad('Only the host can start the match.', 403);
    if (room.state) return bad('Already under way.', 409);

    if (adapter.bots) {
      for (let i = 0; i < room.seats.length; i++) {
        if (!room.seats[i]) {
          room.seats[i] = {
            token: 'bot:' + i,
            name: BOT_NAMES[i % BOT_NAMES.length],
            bot: true,
            lastSeen: now,
          };
        }
      }
    } else if (room.seats.some((s) => !s)) {
      return bad('Wait for your opponent to sit down.', 409);
    }

    try {
      room.state = adapter.create(room.seats, room.options, room.kind);
    } catch (e: any) {
      return bad(e?.message || 'Could not deal.', 400);
    }
    room.state.__botAt = now + BOT_PACE_MS;
    changed = true;
  }

  /* ---------------------------------------------------------------- action */
  if (op === 'action') {
    if (!room.state) return bad('The match has not started.', 409);
    const action = body?.action;
    if (!action || typeof action !== 'object') return bad('No move given.');

    /* 'again' means deal a fresh match on the same chairs. */
    if (action.type === 'again') {
      if (!adapter.over(room.state)) return bad('That match is still going.', 409);
      try {
        room.state = adapter.create(room.seats, room.options, room.kind);
      } catch (e: any) {
        return bad(e?.message || 'Could not deal.', 400);
      }
    } else if (action.type === 'next') {
      if (adapter.parked(room.state)) adapter.advance(room.state);
    } else {
      try {
        adapter.act(room.state, seat, action);
      } catch (e: any) {
        return bad(e?.message || 'That move is not allowed.', 409);
      }
    }
    room.state.__botAt = now + BOT_PACE_MS;
    changed = true;
  }

  /* ----------------------------------------------------------------- leave */
  if (op === 'leave') {
    /* Mid-match a departure leaves a computer player in the chair so the
     * others can finish; in the lobby the chair simply opens again. */
    if (room.state) chair.bot = true;
    else room.seats[seat] = null;
    room.rev++;
    await save(db, room, now);
    return NextResponse.json({ ok: true });
  }

  if (op !== 'state' && op !== 'join' && !changed) return bad('Unknown request.', 404);

  if (pump(room, adapter, now)) changed = true;
  if (changed) room.rev++;

  /* A poll that found nothing new still refreshes lastSeen, but there is no
   * reason to write the row for it. This is most polls. */
  if (changed || idleFor > SEAT_IDLE_MS / 3) await save(db, room, now);

  return reply(room, adapter, seat, token);
}

async function save(db: NonNullable<ReturnType<typeof createServiceClient>>, room: Room, now: number) {
  await db
    .from('game_rooms')
    .update({
      seats: room.seats,
      state: room.state,
      rev: room.rev,
      updated_at: new Date(now).toISOString(),
      expires_at: new Date(now + ROOM_HOURS * 3600_000).toISOString(),
    })
    .eq('code', room.code);
}
