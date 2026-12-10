'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowUpDown, Search, Star, X } from 'lucide-react';
import type { ProPlayer } from '@/lib/database.types';
import {
  STANDING_LABEL, type RosterStanding, initials, leagueLabel, standing, teamName,
} from '@/lib/pro';

/**
 * The Pro Blue roster, browsable.
 *
 * The hub used to print every player grouped under his club, which meant
 * sixty headings for ninety players and a page you had to scroll for a
 * minute to reach the end of. Most clubs have exactly one Wolverine, so the
 * grouping was costing a heading per card.
 *
 * This renders one dense grid instead and does the finding for you: type a
 * name, a club or a position; narrow by league or by where a player actually
 * stands; sort by name, by club or by draft year. Ninety-odd rows is nothing
 * to filter in the browser, so there is no round trip and no spinner.
 *
 * Every player stays in the markup whatever the filters say — they are only
 * hidden — so a crawler still sees the whole roster and every profile link.
 */

type Sort = 'name' | 'team' | 'draft';

const STANDINGS: RosterStanding[] = ['active', 'practice-squad', 'injured-reserve', 'free-agent'];

export default function RosterBrowser({
  players, hideLeagueFilter,
}: {
  players: ProPlayer[];
  /** on a single-league page the chips would all say the same thing */
  hideLeagueFilter?: boolean;
}) {
  const [query, setQuery] = useState('');
  const [league, setLeague] = useState<'all' | 'nfl' | 'nba'>('all');
  const [stand, setStand] = useState<'all' | RosterStanding>('all');
  const [sort, setSort] = useState<Sort>('name');

  /* Derived once per render of the list, not once per card. */
  const rows = useMemo(
    () =>
      players.map((p) => ({
        p,
        team: teamName(p),
        stand: standing(p),
        /* everything worth matching a search against, lowercased once */
        haystack: [
          p.name, p.position, p.pro_team, p.michigan_years, p.accolades,
          p.drafted_by, p.jersey_number, leagueLabel(p.league),
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase(),
      })),
    [players],
  );

  const counts = useMemo(() => {
    const c = { all: rows.length, nfl: 0, nba: 0 } as Record<string, number>;
    const s: Record<string, number> = { all: rows.length };
    for (const r of rows) {
      c[r.p.league] = (c[r.p.league] ?? 0) + 1;
      s[r.stand] = (s[r.stand] ?? 0) + 1;
    }
    return { league: c, standing: s };
  }, [rows]);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    const out = rows.filter(
      (r) =>
        (league === 'all' || r.p.league === league) &&
        (stand === 'all' || r.stand === stand) &&
        (!q || r.haystack.includes(q)),
    );

    out.sort((a, b) => {
      if (sort === 'team') {
        const t = (a.team ?? 'zzz').localeCompare(b.team ?? 'zzz');
        if (t !== 0) return t;
      }
      if (sort === 'draft') {
        const d = (b.p.draft_year ?? 0) - (a.p.draft_year ?? 0);
        if (d !== 0) return d;
        const r = (a.p.draft_round ?? 99) - (b.p.draft_round ?? 99);
        if (r !== 0) return r;
        const k = (a.p.draft_pick ?? 999) - (b.p.draft_pick ?? 999);
        if (k !== 0) return k;
      }
      return a.p.name.localeCompare(b.p.name);
    });

    return out;
  }, [rows, query, league, stand, sort]);

  const shownIds = useMemo(() => new Set(shown.map((r) => r.p.id)), [shown]);
  const order = useMemo(() => new Map(shown.map((r, i) => [r.p.id, i])), [shown]);

  const filtered = query.trim() !== '' || league !== 'all' || stand !== 'all';

  return (
    <>
      {/* ---- the controls, which stay put while the grid scrolls ---- */}
      <div className="sticky top-[68px] z-30 border-b border-[var(--line)] bg-white/92 backdrop-blur">
        <div className="container-page py-3.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <label className="relative min-w-[220px] flex-1">
              <Search
                size={15}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search a name, a club, a position…"
                aria-label="Search players"
                className="input !py-2 pl-10 pr-9 text-[14px]"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-navy"
                >
                  <X size={15} />
                </button>
              )}
            </label>

            {!hideLeagueFilter && (
              <div className="flex shrink-0 gap-1.5">
                <Chip on={league === 'all'} onClick={() => setLeague('all')}>
                  All <Count n={counts.league.all} />
                </Chip>
                <Chip on={league === 'nfl'} onClick={() => setLeague('nfl')}>
                  NFL <Count n={counts.league.nfl ?? 0} />
                </Chip>
                <Chip on={league === 'nba'} onClick={() => setLeague('nba')}>
                  NBA <Count n={counts.league.nba ?? 0} />
                </Chip>
              </div>
            )}

            <label className="relative shrink-0">
              <ArrowUpDown
                size={14}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as Sort)}
                aria-label="Sort players"
                className="input !w-auto !py-2 cursor-pointer pl-8 pr-8 text-[13.5px] font-semibold"
              >
                <option value="name">A to Z</option>
                <option value="team">By club</option>
                <option value="draft">Newest draft</option>
              </select>
            </label>
          </div>

          <div className="mt-2.5 flex flex-wrap gap-1.5">
            <Chip small on={stand === 'all'} onClick={() => setStand('all')}>
              Anywhere
            </Chip>
            {STANDINGS.filter((s) => (counts.standing[s] ?? 0) > 0).map((s) => (
              <Chip key={s} small on={stand === s} onClick={() => setStand(s)}>
                {STANDING_LABEL[s]} <Count n={counts.standing[s] ?? 0} />
              </Chip>
            ))}
          </div>
        </div>
      </div>

      {/* ---- the grid ---- */}
      <section className="container-page py-10">
        <p className="mb-5 text-[13px] font-semibold text-slate-500" aria-live="polite">
          {shown.length} {shown.length === 1 ? 'Wolverine' : 'Wolverines'}
          {filtered && (
            <>
              {' '}of {rows.length}
              <button
                type="button"
                onClick={() => { setQuery(''); setLeague('all'); setStand('all'); }}
                className="ml-3 font-bold text-navy-500 underline-offset-2 hover:underline"
              >
                Clear
              </button>
            </>
          )}
        </p>

        {shown.length === 0 && (
          <div className="card-raised px-6 py-14 text-center">
            <h2 className="font-display text-[19px] font-bold text-navy">No one matches that</h2>
            <p className="mx-auto mt-2 max-w-sm text-[14px] leading-relaxed text-slate-500">
              Try a surname, a club, or a position like &ldquo;CB&rdquo;.
            </p>
          </div>
        )}

        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {rows.map((r) => (
            <li
              key={r.p.id}
              /* Hidden rather than removed: the markup is the roster, and a
                 crawler should see all of it however the filters are set. */
              hidden={!shownIds.has(r.p.id)}
              style={{ order: order.get(r.p.id) ?? 9999 }}
            >
              <PlayerCard player={r.p} team={r.team} stand={r.stand} showLeague={!hideLeagueFilter} />
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

function Count({ n }: { n: number }) {
  return <span className="ml-1 font-normal opacity-55">{n}</span>;
}

function Chip({
  children, on, onClick, small,
}: { children: React.ReactNode; on: boolean; onClick: () => void; small?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      className={`chip shrink-0 border transition ${small ? 'text-[11.5px]' : ''} ${
        on
          ? 'border-maize bg-maize text-navy-700'
          : 'border-[var(--line)] bg-white text-navy-700 hover:border-maize hover:bg-maize-50'
      }`}
    >
      {children}
    </button>
  );
}

const STAND_TONE: Record<RosterStanding, string> = {
  active: 'bg-[var(--win-bg)] text-[color:var(--win)]',
  'practice-squad': 'bg-maize-50 text-maize-700',
  'injured-reserve': 'bg-[var(--loss-bg)] text-[color:var(--loss)]',
  'free-agent': 'bg-slate-100 text-slate-500',
};

function PlayerCard({
  player: p, team, stand: s, showLeague,
}: {
  player: ProPlayer; team: string | null; stand: RosterStanding; showLeague?: boolean;
}) {
  const meta = [p.position, p.jersey_number && `#${p.jersey_number}`]
    .filter(Boolean)
    .join(' · ');

  return (
    <Link prefetch={false}
      href={`/pro/${p.slug}`}
      className={`card-raised group flex h-full items-start gap-3.5 p-4 ${
        p.is_highlight ? 'card-raised-featured' : ''
      }`}
    >
      {/* The headshot when there is one, a monogram when there isn't. Either
          way the same square, so the grid stays on its rhythm. */}
      <span className="relative mt-0.5 flex h-[52px] w-[52px] shrink-0 items-center justify-center overflow-hidden rounded-xl bg-navy">
        {p.headshot_url ? (
          <Image
            src={p.headshot_url}
            alt=""
            fill
            sizes="52px"
            className="object-cover"
          />
        ) : (
          <span className="font-display text-[17px] font-bold text-maize">
            {initials(p.name)}
          </span>
        )}
      </span>

      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-1.5">
          {showLeague && (
            <span className="chip bg-navy px-2 py-0.5 text-[10px] text-maize">
              {leagueLabel(p.league)}
            </span>
          )}
          <span className={`chip px-2 py-0.5 text-[10px] ${STAND_TONE[s]}`}>
            {STANDING_LABEL[s]}
          </span>
          {p.is_highlight && <Star size={12} className="ml-auto shrink-0 text-maize-600" />}
        </span>

        <span className="mt-1.5 block truncate font-display text-[16.5px] font-bold leading-snug text-navy transition group-hover:text-navy-500">
          {p.name}
        </span>

        <span className="mt-0.5 block truncate text-[12.5px] text-slate-500">
          {team ?? 'Unsigned'}
          {meta && <span className="text-slate-400"> &middot; {meta}</span>}
        </span>

        {(p.accolades || p.michigan_years) && (
          <span className="mt-1.5 block truncate text-[11.5px] text-slate-400">
            {p.accolades ?? `Michigan ${p.michigan_years}`}
          </span>
        )}
      </span>
    </Link>
  );
}
