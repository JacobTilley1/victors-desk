import Link from 'next/link';
import { SITE, SITE_URL } from '@/lib/constants';
import { ArrowLeft, Maximize2, Ghost, Map, Trophy, Medal } from 'lucide-react';

/*
 * Maize Maze.
 *
 * The first game in the arcade that is actually about Michigan, so the copy
 * leans on that rather than on the genre alone: the mazes are the Big House
 * and the Diag, and the four rivals are the four you would expect. That is
 * the phrase nobody else is competing for, and it is also the true thing
 * about the game.
 *
 * Deliberately not naming the obvious 1980 arcade cabinet anywhere. It is a
 * trademark and a protected character, the comparison is not mine to make in
 * metadata, and "maze chase" describes the genre perfectly well. The search
 * terms that matter here — maze game, free maze arcade game, browser maze
 * game — carry no such baggage.
 */

const TITLE = 'Maize Maze — Free Maze Arcade Game, No Download';
const DESCRIPTION =
  'Free maze arcade game in your browser. Clear every maize kernel, grab a golden football '
  + 'and turn on the rivals. Four Ann Arbor mazes, four rivals, a daily challenge and no '
  + 'download.';

export const metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    'maze game',
    'free maze arcade game',
    'browser maze game',
    'maze chase game',
    'retro maze game online',
    'michigan game',
    'maze game no download',
    'daily maze challenge',
  ],
  alternates: { canonical: '/games/maize-maze-rivals' },
  openGraph: {
    title: 'Maize Maze — Free Maze Arcade Game',
    description:
      'A wolverine, four rivals and one way out. Clear the kernels, grab a golden football '
      + 'and chase them back. Free in your browser.',
    url: '/games/maize-maze-rivals',
    type: 'website',
  },
};

export default function MaizeMazePage() {
  const url = `${SITE_URL}/games/maize-maze-rivals`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'VideoGame',
        name: 'Maize Maze',
        alternateName: 'Maize Maze — free maze arcade game',
        description:
          'A maze chase arcade game set in Ann Arbor. Collect every maize kernel to clear a '
          + 'maze while four rivals hunt you, each with its own pursuit behaviour. Golden '
          + 'footballs reverse the chase; winged helmets are worth bonus points.',
        url,
        genre: ['Arcade', 'Maze', 'Action'],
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
            name: 'Is this maze game free, and do I need to download it?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'It is free and runs in the page. Nothing to download or install, and no '
                + 'account needed to play — signing in only matters if you want a run on the '
                + 'global leaderboard.',
            },
          },
          {
            '@type': 'Question',
            name: 'How do you play?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Arrow keys, WASD, a swipe or the on-screen pad. Your next turn is buffered '
                + 'until you reach an opening, so you can steer early. Collect every maize '
                + 'kernel to clear the maze, and use the side tunnels to wrap to the far edge.',
            },
          },
          {
            '@type': 'Question',
            name: 'What do the golden footballs do?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'They reverse the chase. For a few seconds the rivals run from you and are '
                + 'worth escalating points, so taking them in a row is where a big score comes '
                + 'from. Winged helmets appear twice per maze for a flat bonus.',
            },
          },
          {
            '@type': 'Question',
            name: 'What are the modes?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Four. Classic gives you three lives over endless rounds. Rival Rush gives '
                + 'you one life and faster rivals. Daily Challenge is the same maze seed for '
                + 'everyone that day. Free Play lets you pick a single maze and practise.',
            },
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
              Maize Maze
            </h1>
            <p className="mt-1 text-[13.5px] text-slate-300">
              A free maze arcade game — a wolverine, four rivals, one way out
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
              href="/games/maize-maze-rivals.html"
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
        src="/games/maize-maze-rivals.html"
        title="Maize Maze — free maze arcade game"
        className="block h-[calc(100vh-140px)] min-h-[620px] w-full border-0"
      />

      <section className="border-t border-[var(--line)] bg-white">
        <div className="container-page max-w-3xl py-12">
          <h2 className="font-display text-[24px] font-bold text-navy">About the game</h2>
          <p className="mt-3 text-[16px] leading-relaxed text-slate-700">
            Maize Maze is a <strong>free maze arcade game</strong> that runs in this page. Clear
            every maize kernel to finish a maze while four rivals come after you. Take a{' '}
            <strong>golden football</strong> and the whole thing reverses for a few seconds —
            they run, you chase, and each one you catch is worth more than the last.
          </p>
          <p className="mt-4 text-[16px] leading-relaxed text-slate-700">
            Your next turn is buffered until you reach an opening, so you steer a corner before
            you get to it rather than hoping to hit the frame exactly. The side tunnels wrap you
            to the opposite edge, which is as often an escape as a trap.
          </p>

          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <Feature icon={<Map size={18} />} title="Four Ann Arbor mazes">
              The Big House on a stadium circuit, Ann Arbor at Night down tight campus lanes, open
              crossings on the Diag, and the winding Victors Tunnel.
            </Feature>
            <Feature icon={<Ghost size={18} />} title="Four rivals, four habits">
              Buckeye comes straight at you. Spartan anticipates your turns. Irish tries to cut
              you off. Badger chases, then backs away.
            </Feature>
            <Feature icon={<Trophy size={18} />} title="On the board">
              Sign in and a finished run goes on the{' '}
              <Link href="/games/leaderboard" className="font-semibold text-navy-500 underline decoration-maize decoration-2 underline-offset-2">
                global leaderboard
              </Link>
              , ranked against everyone else.
            </Feature>
          </div>

          <h2 className="mt-12 font-display text-[22px] font-bold text-navy">
            Is it free? Do I need to download anything?
          </h2>
          <p className="mt-3 text-[16px] leading-relaxed text-slate-700">
            Free, and it plays right here — nothing to download or install. You can play signed
            out and your scores stay in this browser; signing in is only what puts a run on the
            global board.
          </p>

          <h2 className="mt-10 font-display text-[22px] font-bold text-navy">
            What are the four modes?
          </h2>
          <p className="mt-3 text-[16px] leading-relaxed text-slate-700">
            Classic gives you three lives across endless rounds. Rival Rush gives you one life
            and quicker rivals, which is the one worth racing your friends on. Daily Challenge
            hands everyone the same maze seed for the day. Free Play lets you choose a single maze
            and learn it — which is why it is the one mode the leaderboard leaves alone.
          </p>

          <h2 className="mt-10 font-display text-[22px] font-bold text-navy">
            Playing against someone else
          </h2>
          <p className="mt-3 text-[16px] leading-relaxed text-slate-700">
            Every run can be shared as a challenge code. Paste a friend&rsquo;s code and you get
            their maze, their seed and their rivals, which is the only way two scores mean the
            same thing. The Daily does that for everyone at once.
          </p>

          <p className="mt-8 text-[13px] leading-relaxed text-slate-400">
            An original Victors&rsquo; Desk arcade game. The rivals are invented characters, not
            anybody&rsquo;s mascot, and nothing here is affiliated with or endorsed by any school.{' '}
            <Link href="/games" className="font-semibold text-navy-500 underline decoration-maize decoration-2 underline-offset-2">
              The rest of the arcade
            </Link>{' '}
            is football, basketball, hockey and baseball.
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
