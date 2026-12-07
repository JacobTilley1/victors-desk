import Link from 'next/link';
import { ArrowRight, BookMarked } from 'lucide-react';
import { getGames } from '@/lib/results';
import { getCoaches } from '@/lib/coaches';
import { getHistoryPage } from '@/lib/history';
import { getHoopsCoaches, getHoopsGames, getHoopsSeasons, seasonLabel } from '@/lib/basketball';

/**
 * The archive, trailed on the home page.
 *
 * It is the largest thing on the site now and it was reachable only from the
 * nav, so it sits high on the page — above the latest stories, below the
 * hero.
 *
 * Deliberately the one *light* band with a texture to it: the arcade further
 * down owns the dark treatment, and two dark bands on one page would fight.
 * The motif is a ruled ledger, because that is what this section is.
 *
 * The year chips at the bottom are not decoration. This is the most-crawled
 * page on the site, so every link out of here is a path into a deep archive
 * page that would otherwise sit three clicks down.
 */
export default async function HistoryStrip() {
  const [seasonsPage, fbGames, fbCoaches, bbSeasons, bbGames, bbCoaches] = await Promise.all([
    getHistoryPage('seasons'),
    getGames(),
    getCoaches(),
    getHoopsSeasons(),
    getHoopsGames(),
    getHoopsCoaches(),
  ]);

  const fbSeasons = seasonsPage?.entries ?? [];
  const totalSeasons = fbSeasons.length + bbSeasons.entries.length;
  const totalGames = fbGames.length + bbGames.length;
  const totalCoaches = fbCoaches.length + bbCoaches.length;

  /* Four football seasons and the newest basketball one, newest first. */
  const recentFootball = fbSeasons.slice(0, 4);
  const recentHoops = bbSeasons.entries.slice(0, 1);

  return (
    <section className="history-ledger relative overflow-hidden border-y border-[var(--line)]">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_90%_at_88%_0%,rgba(255,203,5,0.22),transparent_62%)]" />

      <div className="container-page relative py-14">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-xl">
            <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-maize-700">
              <BookMarked size={13} /> The archive
            </p>
            <h2 className="mt-3 font-display text-[30px] font-bold leading-[1.1] tracking-tight text-navy sm:text-[38px]">
              Every season, every game,
              <span className="block">kept on the record.</span>
            </h2>
            <p className="mt-4 text-[15.5px] leading-relaxed text-slate-600">
              Not opinion pieces &mdash; reference. Michigan football and basketball,
              written up season by season and game by game, and added to rather than
              replaced.
            </p>
          </div>

          <Link href="/history" className="btn-navy">
            Open the archive
            <ArrowRight size={15} />
          </Link>
        </div>

        <dl className="mt-10 grid grid-cols-3 gap-4 border-y border-navy/10 py-6 sm:max-w-lg">
          <Figure value={totalSeasons} label="seasons" />
          <Figure value={totalGames} label="games logged" />
          <Figure value={totalCoaches} label="head coaches" />
        </dl>

        <div className="mt-10 grid gap-5 lg:grid-cols-2">
          <SportTile
            href="/history/football"
            kicker="The gridiron"
            title="Football"
            line={`${fbSeasons.length} seasons · ${fbGames.length} games · ${fbCoaches.length} coaches`}
            links={[
              ...recentFootball.map((e) => ({
                href: `/history/seasons/${e.year}`,
                label: String(e.year),
              })),
              { href: '/history/the-game', label: 'The Game' },
              { href: '/history/michigan-state', label: 'Paul Bunyan' },
            ]}
            art={<FootballArt />}
          />
          <SportTile
            href="/history/basketball"
            kicker="The hardwood"
            title="Basketball"
            line={`${bbSeasons.entries.length} ${
              bbSeasons.entries.length === 1 ? 'season' : 'seasons'
            } · ${bbGames.length} games · ${bbCoaches.length} ${
              bbCoaches.length === 1 ? 'coach' : 'coaches'
            }`}
            links={[
              ...recentHoops.map((e) => ({
                href: `/history/basketball/seasons/${e.year}`,
                label: seasonLabel(e.year),
              })),
              { href: '/history/basketball/results', label: 'Every game' },
              { href: '/history/basketball/coaches', label: 'Coaches' },
            ]}
            art={<BasketballArt />}
          />
        </div>
      </div>
    </section>
  );
}

function Figure({ value, label }: { value: number; label: string }) {
  return (
    <div>
      <dt className="font-display text-[30px] font-bold leading-none text-navy sm:text-[34px]">
        {value}
      </dt>
      <dd className="mt-1.5 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-slate-500">
        {label}
      </dd>
    </div>
  );
}

/*
 * The whole tile is one link, with the chips inside it as separate links.
 * Nesting an <a> inside an <a> is invalid and the browser will unnest it, so
 * the tile's own link is a full-size overlay behind the chips instead, and
 * the chips sit above it.
 */
function SportTile({
  href, kicker, title, line, links, art,
}: {
  href: string;
  kicker: string;
  title: string;
  line: string;
  links: { href: string; label: string }[];
  art: React.ReactNode;
}) {
  return (
    <div className="card-raised group relative overflow-hidden">
      <Link href={href} className="absolute inset-0 z-0" aria-label={`Michigan ${title} history`}>
        <span className="sr-only">Michigan {title} history</span>
      </Link>

      <div className="relative h-[120px] overflow-hidden bg-navy">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_72%_130%,rgba(255,203,5,0.3),transparent_60%)]" />
        {art}
        <p className="absolute left-6 top-5 text-[10.5px] font-bold uppercase tracking-[0.2em] text-maize">
          {kicker}
        </p>
        <h3 className="absolute bottom-4 left-6 font-display text-[28px] font-bold leading-none text-white">
          {title}
        </h3>
        <span className="absolute bottom-5 right-6 inline-flex items-center gap-1.5 text-[12.5px] font-bold text-maize">
          Open
          <ArrowRight size={13} className="transition-transform group-hover:translate-x-1" />
        </span>
      </div>

      <div className="relative z-10 p-6">
        <p className="font-mono text-[12.5px] text-slate-500">{line}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="chip border border-[var(--line)] bg-white text-navy-700 transition hover:border-maize hover:bg-maize-50"
            >
              {l.label}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

function FootballArt() {
  return (
    <svg
      viewBox="0 0 420 120"
      aria-hidden
      className="absolute inset-0 h-full w-full"
      preserveAspectRatio="xMaxYMid slice"
    >
      <g stroke="rgba(255,255,255,0.10)" strokeWidth="2">
        {[40, 92, 144, 196, 248, 300, 352].map((x) => (
          <line key={x} x1={x} y1="0" x2={x} y2="120" />
        ))}
      </g>
      <g transform="translate(330 58) rotate(-22)">
        <ellipse rx="48" ry="29" fill="rgba(255,203,5,0.15)" />
        <ellipse rx="48" ry="29" fill="none" stroke="#FFCB05" strokeWidth="2.5" />
        <path d="M-34 0 H34" stroke="#FFCB05" strokeWidth="2.5" />
        <g stroke="#FFCB05" strokeWidth="2.5">
          {[-14, -5, 5, 14].map((x) => (
            <line key={x} x1={x} y1="-7" x2={x} y2="7" />
          ))}
        </g>
      </g>
    </svg>
  );
}

function BasketballArt() {
  return (
    <svg
      viewBox="0 0 420 120"
      aria-hidden
      className="absolute inset-0 h-full w-full"
      preserveAspectRatio="xMaxYMid slice"
    >
      <g fill="none" stroke="rgba(255,255,255,0.10)" strokeWidth="2">
        <circle cx="96" cy="60" r="78" />
        <circle cx="96" cy="60" r="44" />
      </g>
      <g transform="translate(332 60)">
        <circle r="43" fill="rgba(255,203,5,0.15)" />
        <circle r="43" fill="none" stroke="#FFCB05" strokeWidth="2.5" />
        <path d="M-43 0 H43" stroke="#FFCB05" strokeWidth="2.5" />
        <path d="M0 -43 V43" stroke="#FFCB05" strokeWidth="2.5" />
        <path d="M-31 -30 Q0 0 -31 30" stroke="#FFCB05" strokeWidth="2.5" fill="none" />
        <path d="M31 -30 Q0 0 31 30" stroke="#FFCB05" strokeWidth="2.5" fill="none" />
      </g>
    </svg>
  );
}
