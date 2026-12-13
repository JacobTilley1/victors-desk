import Link from 'next/link';
import { SITE, SITE_URL } from '@/lib/constants';
import { ArrowLeft, Maximize2, Medal, Grid3x3, Timer, Trophy } from 'lucide-react';

/*
 * Worm.
 *
 * A snake game, and "snake game" is the phrase with the volume, so it leads
 * the title and the copy. The genre name is generic — no trademark to work
 * around here, unlike Maize Maze or Stadium Climb.
 */

const TITLE = 'Worm — Free Snake Game, No Download';
const DESCRIPTION =
  'Free snake game in your browser. Grow the worm across five fields — solid walls, wrap-around edges, fixed obstacles, a two-minute drill and a shared daily. No download and no account.';

export const metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
      "snake game",
      "free snake game online",
      "browser snake game",
      "snake game no download",
      "retro snake game",
      "classic snake arcade",
      "daily snake challenge",
      "free arcade game"
  ],
  alternates: { canonical: '/games/worm' },
  openGraph: {
    title: 'Worm — Free Snake Game',
    description: 'The longer you get, the smaller the field. Five ways to play, free in your browser.',
    url: '/games/worm',
    type: 'website',
  },
};

export default function Page() {
  const url = `${SITE_URL}/games/worm`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'VideoGame',
        name: 'Worm',
        description: "A snake game played in the browser. Steer a growing worm around five different fields — solid walls, wrap-around edges, fixed obstacles, a timed two-minute drill and a shared daily layout — at several difficulties.",
        url,
        genre: ["Arcade","Puzzle"],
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
            name: "What are the different fields?",
            acceptedAnswer: { '@type': 'Answer', text: "Five. Classic has solid walls. Open Field wraps you through the edges. Obstacle Course adds fixed barriers. The Two-Minute Drill is 120 seconds against the clock. The Daily Challenge gives everyone the same field and the same food that day." },
          },
          {
            '@type': 'Question',
            name: "Does it work on a phone?",
            acceptedAnswer: { '@type': 'Answer', text: "Yes. Swipe to steer, or use the on-screen controls." },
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
              Worm
            </h1>
            <p className="mt-1 text-[13.5px] text-slate-300">
              A free snake game — five fields, one very long worm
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
              href="/games/worm.html"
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
        src="/games/worm.html"
        title="Worm — free snake game"
        className="block h-[calc(100vh-140px)] min-h-[620px] w-full border-0"
      />

      <section className="border-t border-[var(--line)] bg-white">
        <div className="container-page max-w-3xl py-12">
          <h2 className="font-display text-[24px] font-bold text-navy">About the game</h2>
          <p className="mt-3 text-[16px] leading-relaxed text-slate-700">
            Worm is a <strong>free snake game</strong> that runs in this page. Eat, grow, and do not meet yourself. The trick of the genre has always been that success is the thing that kills you: every point makes the field smaller.
          </p>
          <p className="mt-4 text-[16px] leading-relaxed text-slate-700">
            Classic gives you solid walls. Open Field wraps you through the edges, which sounds like mercy until you come back out somewhere you did not plan. Obstacle Course adds fixed barriers, and the Two-Minute Drill takes the patience out of it entirely.
          </p>

          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <Feature icon={<Grid3x3 size={18} />} title="Five fields">
              Classic walls, wrap-around Open Field, barriered Obstacle Course, a timed drill, and a shared Daily.
            </Feature>
            <Feature icon={<Timer size={18} />} title="Two-Minute Drill">
              120 seconds, no time to be careful. The mode where a bad turn costs the whole run.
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
            What are the five fields?
          </h2>
          <p className="mt-3 text-[16px] leading-relaxed text-slate-700">
            Classic is solid walls and endless growth. Open Field wraps through the edges. Obstacle Course adds fixed barriers to navigate. The Two-Minute Drill is 120 seconds against the clock. The Daily Challenge puts everyone on the same field with the same food.
          </p>

          <h2 className="mt-10 font-display text-[22px] font-bold text-navy">
            How is difficulty handled on the leaderboard?
          </h2>
          <p className="mt-3 text-[16px] leading-relaxed text-slate-700">
            Each field has one board, holding your best score at any difficulty. The in-game records are kept per difficulty if you want a fairer personal comparison.
          </p>

          <p className="mt-8 text-[13px] leading-relaxed text-slate-400">
            An original Victors&rsquo; Desk arcade game. <Link href="/games" className="font-semibold text-navy-500 underline decoration-maize decoration-2 underline-offset-2">The rest of the arcade</Link> is football, basketball, hockey and baseball.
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
