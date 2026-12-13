import Link from 'next/link';
import { SITE, SITE_URL } from '@/lib/constants';
import { ArrowLeft, Maximize2, MoveUp, Shield, Trophy, Medal } from 'lucide-react';

/*
 * Stadium Climb.
 *
 * Shipped under a different name than it arrived with. The game is entirely
 * original — sprites, stages, physics — but it was called "Wolverine Kong",
 * and a climb-the-girders game with "Kong" in the title points straight at a
 * trademark whose owner enforces it hard. The name is also the part that gets
 * indexed, so it changed everywhere including inside the game; see
 * outputs/rename_climb.mjs for the list.
 *
 * "Climbing arcade game" is the phrase that carries the search volume here
 * and borrows nothing, so it leads the title and the copy.
 */

const TITLE = 'Stadium Climb — Free Climbing Arcade Game, No Download';
const DESCRIPTION =
  'Free climbing arcade game in your browser. Scale the stadium, jump the rolling footballs, '
  + 'grab a winged helmet and get past the wolverine at the top to take the trophy. No '
  + 'download and no account.';

export const metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    'climbing arcade game',
    'free climbing game',
    'retro platform game browser',
    'ladder climbing arcade game',
    'browser arcade game no download',
    'jump and climb game',
    'michigan game',
    'daily arcade challenge',
  ],
  alternates: { canonical: '/games/stadium-climb' },
  openGraph: {
    title: 'Stadium Climb — Free Climbing Arcade Game',
    description:
      "It's fourth and goal. Scale the stadium, jump the footballs and get past the furious "
      + 'wolverine. Free in your browser.',
    url: '/games/stadium-climb',
    type: 'website',
  },
};

export default function StadiumClimbPage() {
  const url = `${SITE_URL}/games/stadium-climb`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'VideoGame',
        name: 'Stadium Climb',
        alternateName: 'Stadium Climb — free climbing arcade game',
        description:
          'A retro climbing arcade game set in a football stadium. Climb ladders and girders '
          + 'while footballs roll down at you, collect winged helmets for a temporary power '
          + 'play, and reach the championship trophy at the top.',
        url,
        genre: ['Arcade', 'Platform', 'Action'],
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
            name: 'Is this climbing game free, and do I need to download it?',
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
              text: 'Arrow keys or WASD to move, up and down to climb a ladder, space or X to '
                + 'jump. Touch controls work on a phone. Footballs roll down the stadium at '
                + 'you; jumping one scores, and standing still does not.',
            },
          },
          {
            '@type': 'Question',
            name: 'What does the winged helmet do?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'It gives you a nine-second power play. Picking one up at the right moment '
                + 'is usually the difference between a clean climb and losing a life near the '
                + 'top.',
            },
          },
          {
            '@type': 'Question',
            name: 'What are the modes?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Four. Classic gives you three lives across the full tour of stadiums. '
                + 'Rival Rush gives you one life and faster hazards. Daily Drive is the same '
                + 'seed for everyone that day. Free Play lets you pick a single stadium.',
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
              Stadium Climb
            </h1>
            <p className="mt-1 text-[13.5px] text-slate-300">
              A free climbing arcade game — it&rsquo;s fourth and goal, and the trophy is at the top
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
              href="/games/stadium-climb.html"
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
        src="/games/stadium-climb.html"
        title="Stadium Climb — free climbing arcade game"
        className="block h-[calc(100vh-140px)] min-h-[620px] w-full border-0"
      />

      <section className="border-t border-[var(--line)] bg-white">
        <div className="container-page max-w-3xl py-12">
          <h2 className="font-display text-[24px] font-bold text-navy">About the game</h2>
          <p className="mt-3 text-[16px] leading-relaxed text-slate-700">
            Stadium Climb is a <strong>free climbing arcade game</strong> that runs in this page.
            You start at the bottom of a stadium and the trophy is at the top. Between the two
            are ladders, girders, and footballs rolling down at you the whole way.
          </p>
          <p className="mt-4 text-[16px] leading-relaxed text-slate-700">
            Jumping a football scores; waiting for a gap does not. That tension is the game — the
            clock is running, the safe route is the slow one, and the furious wolverine at the
            top is not going anywhere.
          </p>

          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <Feature icon={<MoveUp size={18} />} title="Four stadiums">
              Each one lays its ladders out differently, so the route you learned on the first
              does not transfer to the third.
            </Feature>
            <Feature icon={<Shield size={18} />} title="Winged helmets">
              Nine seconds of power play. Taking one early is a waste; taking one on the top
              floor is usually how a run survives.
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
            How do you play?
          </h2>
          <p className="mt-3 text-[16px] leading-relaxed text-slate-700">
            Arrows or WASD to move, up and down on a ladder, space or X to jump. Touch controls
            work on a phone, so it plays on the walk to class as well as at a desk.
          </p>

          <h2 className="mt-10 font-display text-[22px] font-bold text-navy">
            Is it free? Do I need to download anything?
          </h2>
          <p className="mt-3 text-[16px] leading-relaxed text-slate-700">
            Free, and it plays right here — nothing to download or install. Play signed out and
            your records stay in this browser; signing in is what puts a run on the global board.
          </p>

          <h2 className="mt-10 font-display text-[22px] font-bold text-navy">
            What are the four modes?
          </h2>
          <p className="mt-3 text-[16px] leading-relaxed text-slate-700">
            Classic gives you three lives across the full tour. Rival Rush gives you one life and
            quicker hazards. Daily Drive hands everyone the same seed for the day, which makes it
            the mode where two scores actually mean the same thing. Free Play lets you pick a
            stadium and learn it — which is why the leaderboard leaves that one alone.
          </p>

          <p className="mt-8 text-[13px] leading-relaxed text-slate-400">
            An original Victors&rsquo; Desk arcade game — every sprite, stage and rule built here.
            Not affiliated with or endorsed by any school or any other game.{' '}
            <Link href="/games/crossing-blue-gameday" className="font-semibold text-navy-500 underline decoration-maize decoration-2 underline-offset-2">
              Crossing Blue
            </Link>{' '}
            and{' '}
            <Link href="/games/maize-maze-rivals" className="font-semibold text-navy-500 underline decoration-maize decoration-2 underline-offset-2">
              Maize Maze
            </Link>{' '}
            are its companions in the{' '}
            <Link href="/games" className="font-semibold text-navy-500 underline decoration-maize decoration-2 underline-offset-2">
              arcade
            </Link>
            .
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
