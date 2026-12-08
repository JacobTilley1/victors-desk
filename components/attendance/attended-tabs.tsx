'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, MapPin, NotebookPen, Star, Ticket, Users } from 'lucide-react';
import type { GameAttendance } from '@/lib/database.types';
/* The shared module, not lib/attendance: that one reaches a server
   client, which a client component cannot import. */
import { seatLine, type GameLine } from '@/lib/attendance-shared';

/**
 * The collection, football and basketball.
 *
 * One page with two tabs rather than two pages: a fan's collection is one
 * thing, the counts are small, and switching should not cost a navigation.
 * The data for both arrives with the page, so the tab is a state flip.
 */

export type Row = { entry: GameAttendance; game: GameLine | null };

export type Summary = {
  games: number;
  record: string;
  wins: number;
  losses: number;
  venues: number;
  seasons: number;
  winPct: number | null;
  averageRating: string | null;
};

type Side = { rows: Row[]; summary: Summary };

export default function AttendedTabs({
  football, basketball,
}: { football: Side; basketball: Side }) {
  const [sport, setSport] = useState<'football' | 'basketball'>(
    /* Open on whichever side has something in it. A fan who has only logged
       basketball should not land on an empty football tab. */
    football.rows.length === 0 && basketball.rows.length > 0 ? 'basketball' : 'football',
  );

  const side = sport === 'football' ? football : basketball;
  const root = sport === 'football' ? '/history/results' : '/history/basketball/results';
  const browse = sport === 'football' ? '/history/football' : '/history/basketball';

  return (
    <>
      <div className="sticky top-[68px] z-30 border-b border-[var(--line)] bg-white/92 backdrop-blur">
        <div className="container-page flex gap-1.5 py-3">
          <Tab on={sport === 'football'} onClick={() => setSport('football')}>
            Football <Count n={football.rows.length} />
          </Tab>
          <Tab on={sport === 'basketball'} onClick={() => setSport('basketball')}>
            Basketball <Count n={basketball.rows.length} />
          </Tab>
        </div>
      </div>

      <section className="container-page py-10">
        {side.rows.length === 0 ? (
          <div className="card-raised mx-auto max-w-xl p-10 text-center">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-navy text-maize">
              <Ticket size={26} />
            </span>
            <h2 className="mt-5 font-display text-[21px] font-bold text-navy">
              Nothing logged yet
            </h2>
            <p className="mx-auto mt-2.5 max-w-sm text-[14.5px] leading-relaxed text-slate-600">
              Find a game you were at and add it. There&rsquo;s a box at the foot of every
              game page in the archive.
            </p>
            <Link href={browse} className="btn-primary btn-sm mt-6">
              Browse the {sport} archive
              <ArrowRight size={14} />
            </Link>
          </div>
        ) : (
          <>
            <dl className="mb-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
              <Figure value={String(side.summary.games)} label="games" />
              <Figure
                value={side.summary.record}
                label={side.summary.winPct !== null ? `in person · ${side.summary.winPct}%` : 'in person'}
                accent
              />
              <Figure value={String(side.summary.venues)} label={side.summary.venues === 1 ? 'venue' : 'venues'} />
              <Figure
                value={side.summary.averageRating ?? '—'}
                label="average rating"
              />
            </dl>

            <ul className="grid gap-3">
              {side.rows.map(({ entry, game }) => (
                <li key={entry.id}>
                  <Entry entry={entry} game={game} root={root} />
                </li>
              ))}
            </ul>
          </>
        )}
      </section>
    </>
  );
}

function Entry({ entry, game, root }: { entry: GameAttendance; game: GameLine | null; root: string }) {
  const seat = seatLine(entry);
  const score =
    game?.result && game.points_for !== null && game.points_against !== null
      ? `${game.result} ${game.points_for}–${game.points_against}${game.overtime ? ` (${game.overtime})` : ''}`
      : null;

  const tone =
    game?.result === 'W' ? 'score-win' : game?.result === 'L' ? 'score-loss' : 'score-tie';

  const matchup = game
    ? game.site === 'away'
      ? `at ${game.opponent}`
      : game.site === 'neutral'
      ? `${game.opponent} (neutral site)`
      : `vs. ${game.opponent}`
    : entry.game_slug;

  return (
    <Link href={`${root}/${entry.game_slug}`} className="card-raised group block p-5">
      <div className="flex flex-wrap items-start gap-x-4 gap-y-2">
        <span className="font-display text-[26px] font-bold leading-none text-navy">
          {game?.season ?? ''}
        </span>

        <div className="min-w-0 flex-1">
          <p className="font-display text-[17px] font-bold leading-snug text-navy transition group-hover:text-navy-500">
            Michigan {matchup}
          </p>
          <p className="mt-0.5 text-[12.5px] text-slate-400">
            {[
              game?.game_date
                ? new Date(`${game.game_date}T12:00:00`).toLocaleDateString('en-US', {
                    month: 'short', day: 'numeric', year: 'numeric',
                  })
                : null,
              game?.venue,
              game?.stage ?? game?.postseason,
            ].filter(Boolean).join(' · ')}
          </p>
        </div>

        {entry.rating && (
          <span className="flex items-center gap-0.5">
            {[1, 2, 3, 4, 5].map((n) => (
              <Star
                key={n}
                size={13}
                className={n <= entry.rating! ? 'fill-maize text-maize' : 'text-slate-200'}
              />
            ))}
          </span>
        )}

        {score && <span className={`chip shrink-0 border font-mono ${tone}`}>{score}</span>}
      </div>

      {(seat || entry.companions) && (
        <p className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-[13px] text-slate-600">
          {seat && (
            <span className="inline-flex items-center gap-1.5">
              <MapPin size={13} className="text-maize-600" /> {seat}
            </span>
          )}
          {entry.companions && (
            <span className="inline-flex items-center gap-1.5">
              <Users size={13} className="text-maize-600" /> With {entry.companions}
            </span>
          )}
        </p>
      )}

      {entry.notes && (
        <p className="mt-3 flex items-start gap-2 border-l-[3px] border-maize/70 bg-maize-50/40 py-2 pl-3.5 pr-3 text-[13.5px] leading-relaxed text-navy-800">
          <NotebookPen size={13} className="mt-1 shrink-0 text-maize-700" />
          <span className="line-clamp-3 whitespace-pre-wrap">{entry.notes}</span>
        </p>
      )}
    </Link>
  );
}

function Figure({ value, label, accent }: { value: string; label: string; accent?: boolean }) {
  return (
    <div className="card-raised p-4">
      <dd
        className={`font-display text-[28px] font-bold leading-none ${
          accent ? 'text-maize-700' : 'text-navy'
        }`}
      >
        {value}
      </dd>
      <dt className="mt-1.5 text-[10.5px] font-semibold uppercase tracking-[0.13em] text-slate-400">
        {label}
      </dt>
    </div>
  );
}

function Count({ n }: { n: number }) {
  return <span className="ml-1 font-normal opacity-55">{n}</span>;
}

function Tab({
  children, on, onClick,
}: { children: React.ReactNode; on: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      className={`chip shrink-0 border px-4 py-1.5 text-[13px] transition ${
        on
          ? 'border-maize bg-maize text-navy-700'
          : 'border-[var(--line)] bg-white text-navy-700 hover:border-maize hover:bg-maize-50'
      }`}
    >
      {children}
    </button>
  );
}
