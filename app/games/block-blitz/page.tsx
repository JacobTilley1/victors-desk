import Link from 'next/link';
import { SITE, SITE_URL } from '@/lib/constants';
import { ArrowLeft, Maximize2, Medal, Layers, Timer, Trophy } from 'lucide-react';

/*
 * Block Blitz.
 *
 * The genre's famous ancestor goes unnamed, same reasoning as Maize Maze and
 * Crossing Blue: it is a trademark and "falling-block puzzle" describes the
 * thing without borrowing it. The search volume sits on the generic phrases
 * anyway.
 *
 * Note the leaderboard carries four of the five modes. The 40-Line Sprint is
 * won by the fastest TIME, so ranking it by score would put the slowest
 * careful player on top — it is left to the in-game board.
 */

const TITLE = 'Block Blitz — Free Falling-Block Puzzle Game, No Download';
const DESCRIPTION =
  'Free falling-block puzzle game in your browser. Five modes: endless Marathon, 40-line Sprint, two-minute Blitz, Pressure, and a Daily everyone shares. No download and no account.';

export const metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
      "falling block puzzle game",
      "free block puzzle game",
      "browser puzzle game no download",
      "line clearing puzzle game",
      "retro block game online",
      "stacking puzzle game",
      "daily puzzle challenge",
      "free arcade puzzle"
  ],
  alternates: { canonical: '/games/block-blitz' },
  openGraph: {
    title: 'Block Blitz — Free Falling-Block Puzzle Game',
    description: 'Stack it, clear it, survive it. Five modes and four difficulties, free in your browser.',
    url: '/games/block-blitz',
    type: 'website',
  },
};

export default function Page() {
  const url = `${SITE_URL}/games/block-blitz`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'VideoGame',
        name: 'Block Blitz',
        description: "A falling-block puzzle game played in the browser. Rotate and drop pieces to clear lines across five modes — endless Marathon, a 40-line Sprint, a two-minute scoring Blitz, a Pressure mode with rising garbage, and a shared Daily — at four difficulties.",
        url,
        genre: ["Puzzle","Arcade"],
        gamePlatform: 'Web browser',
        applicationCategory: 'Game',
        operatingSystem: 'Any (web browser)',
        playMode: 'SinglePlayer',
        inLanguage: 'en',
        publisher: { '@type': 'Organization', name: SITE.name, url: SITE_URL },
        author: { '@type': 'Organization', name: SITE.name, url: SITE_URL },
        offers: {
          '@type': 'Offer', price: '0', priceCurrency: 'USD',
          availability: 'https://schema.org/InStock',
        },
      },
      {
        '@type': 'FAQPage',
        mainEntity: [
          {
            '@type': 'Question',
            name: "Is it free, and do I need to download anything?",
            acceptedAnswer: { '@type': 'Answer', text: "It is free and runs in the page. Nothing to download or install, and no account needed to play." },
          },
          {
            '@type': 'Question',
            name: "What are the five modes?",
            acceptedAnswer: { '@type': 'Answer', text: "Marathon is an endless stack that keeps speeding up. The 40-Line Sprint is forty lines as fast as you can clear them. The Two-Minute Blitz is the most points in 120 seconds. Pressure sends garbage rows up from below. The Daily Challenge gives everyone the same pieces that day." },
          },
          {
            '@type': 'Question',
            name: "Why is the Sprint not on the global leaderboard?",
            acceptedAnswer: { '@type': 'Answer', text: "Because it is won by the fastest time, not the highest score. A global board that ranked it on points would put the slowest player at the top, so Sprint records stay inside the game." },
          },
        ],
      },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <div className="border-b border-[var(--line)] bg-navy py-5 text-white">
        <div className="container-page flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-0">
            <Link
              href="/games"
              className="mb-1.5 flex w-fit items-center gap-1.5 text-[12.5px] font-semibold text-slate-300 transition hover:text-maize"
            >
              <ArrowLeft size={13} /> Games
            </Link>
            <h1 className="font-display text-[24px] font-bold leading-tight sm:text-[28px]">
              Block Blitz
            </h1>
            <p className="mt-1 text-[13.5px] text-slate-300">
              A free falling-block puzzle — five modes, rising speed
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/games/leaderboard"
              className="btn border border-white/20 bg-white/5 btn-sm text-white hover:bg-white/10"
            >
              <Medal size={13} /> Leaderboard
            </Link>
            <a
              href="/games/block-blitz.html"
              target="_blank"
              rel="noopener noreferrer"
              className="btn border border-white/20 bg-white/5 btn-sm text-white hover:bg-white/10"
            >
              <Maximize2 size={13} /> Full screen
            </a>
          </div>
        </div>
      </div>

      {/* Standalone document so its script never loads on any other page. */}
      <iframe
        src="/games/block-blitz.html"
        title="Block Blitz — free falling-block puzzle game"
        className="block h-[calc(100vh-140px)] min-h-[620px] w-full border-0"
      />

      <section className="border-t border-[var(--line)] bg-white">
        <div className="container-page max-w-3xl py-12">
          <h2 className="font-display text-[24px] font-bold text-navy">About the game</h2>
          <p className="mt-3 text-[16px] leading-relaxed text-slate-700">
            Block Blitz is a <strong>free falling-block puzzle game</strong> that runs in this page. Pieces fall, you turn and place them, full rows disappear. What changes is the pressure you are under while you do it.
          </p>
          <p className="mt-4 text-[16px] leading-relaxed text-slate-700">
            Marathon speeds up until you cannot keep ahead of it. Sprint is forty lines as fast as you can manage. The two-minute Blitz is pure points. Pressure pushes garbage rows up from underneath, so the stack grows whether you earn it or not.
          </p>

          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <Feature icon={<Layers size={18} />} title="Five modes">
              Marathon, 40-Line Sprint, Two-Minute Blitz, Pressure, and a Daily on the same pieces for everyone.
            </Feature>
            <Feature icon={<Timer size={18} />} title="Four difficulties">
              From a gentle opening speed up to one that gives you almost no time to think.
            </Feature>
            <Feature icon={<Trophy size={18} />} title="On the board">
              Sign in and a finished run goes on the <Link href="/games/leaderboard" className="font-semibold text-navy-500 underline decoration-maize decoration-2 underline-offset-2">global leaderboard</Link>.
            </Feature>
          </div>

          <h2 className="mt-10 font-display text-[22px] font-bold text-navy">
            Is it free? Do I need to download anything?
          </h2>
          <p className="mt-3 text-[16px] leading-relaxed text-slate-700">
            Free, and it plays right here — nothing to download or install. Play signed out and your records stay in this browser; signing in is what puts a run on the global board.
          </p>

          <h2 className="mt-10 font-display text-[22px] font-bold text-navy">
            Which modes are ranked globally?
          </h2>
          <p className="mt-3 text-[16px] leading-relaxed text-slate-700">
            Marathon, Two-Minute Blitz, Pressure and the Daily. The 40-Line Sprint is not, because it is won by the fastest time rather than the highest score — ranking it by points would reward the slowest player. Its records live in the game.
          </p>

          <h2 className="mt-10 font-display text-[22px] font-bold text-navy">
            How is difficulty handled on the leaderboard?
          </h2>
          <p className="mt-3 text-[16px] leading-relaxed text-slate-700">
            Each mode has one board, holding your best score at any difficulty. Splitting every mode four ways would turn five modes into twenty boards, and nobody reads twenty boards.
          </p>

          <p className="mt-8 text-[13px] leading-relaxed text-slate-400">
            An original Victors&rsquo; Desk arcade game. Not affiliated with or endorsed by any other game. <Link href="/games" className="font-semibold text-navy-500 underline decoration-maize decoration-2 underline-offset-2">The rest of the arcade</Link> is football, basketball, hockey and baseball.
          </p>
        </div>
      </section>
    </>
  );
}

function Feature({
  icon, title, children,
}: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <div className="card-raised p-5">
      <span className="text-maize-600">{icon}</span>
      <h3 className="mt-2 font-display text-[15.5px] font-bold text-navy">{title}</h3>
      <p className="mt-1.5 text-[13.5px] leading-relaxed text-slate-600">{children}</p>
    </div>
  );
}
