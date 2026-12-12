import Link from 'next/link';
import { SITE, SITE_URL } from '@/lib/constants';
import { ArrowLeft, Maximize2, Car, Waves, Trophy, Medal } from 'lucide-react';

/*
 * Crossing Blue.
 *
 * Michigan-flavoured all the way down — rival game-day traffic, the Huron
 * River, five end zones, the Big House on the HUD — so the copy leans on
 * that rather than on the genre alone.
 *
 * As with Maize Maze, the obvious 1981 cabinet goes unnamed: trademark, and
 * "crossing arcade game" describes the thing without borrowing anybody's.
 * The game itself says "one frog", and a frog is not a trademark, so the
 * word stays.
 */

const TITLE = 'Crossing Blue — Free Crossing Arcade Game, No Download';
const DESCRIPTION =
  'Free crossing arcade game in your browser. Hop five lanes of rival game-day traffic, ride '
  + 'the logs and turtles down the Huron, and reach all five end zones before kickoff. No '
  + 'download and no account.';

export const metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    'crossing arcade game',
    'free crossing game',
    'road crossing game online',
    'retro arcade game browser',
    'traffic dodging game',
    'browser arcade game no download',
    'michigan game',
    'daily arcade challenge',
  ],
  alternates: { canonical: '/games/crossing-blue-gameday' },
  openGraph: {
    title: 'Crossing Blue — Free Crossing Arcade Game',
    description:
      'One frog. Five lanes of traffic. A river full of trouble. Reach five Michigan end '
      + 'zones before kickoff, free in your browser.',
    url: '/games/crossing-blue-gameday',
    type: 'website',
  },
};

export default function CrossingBluePage() {
  const url = `${SITE_URL}/games/crossing-blue-gameday`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'VideoGame',
        name: 'Crossing Blue',
        alternateName: 'Crossing Blue — free crossing arcade game',
        description:
          'A retro crossing arcade game set on a Michigan game day. Hop five lanes of rival '
          + 'traffic, then ride logs and surfacing turtles across the Huron River to fill all '
          + 'five end zones before the clock runs out.',
        url,
        genre: ['Arcade', 'Action'],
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
            name: 'Is this crossing game free, and do I need to download it?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'It is free and runs in the page. Nothing to download or install, and no '
                + 'account needed to play — signing in only matters if you want a run on the '
                + 'global leaderboard.',
            },
          },
          {
            '@type': 'Question',
            name: 'How does scoring work?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Ten points for every new row forward, 500 for reaching an end zone, a '
                + 'bonus for the time you had left, and 1,000 for filling all five. The golden '
                + 'football is worth another 300 if you can reach it.',
            },
          },
          {
            '@type': 'Question',
            name: 'What do the amber turtle shells mean?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'An amber shell is a turtle about to dive. Stand on one and you go under '
                + 'with it, so the river half of the crossing is about reading which platforms '
                + 'will still be there when you land.',
            },
          },
          {
            '@type': 'Question',
            name: 'What are the modes?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Four. Classic gives you three lives across four game-day crossings. Rush '
                + 'Hour thickens the traffic. Daily Challenge gives everyone the same starting '
                + 'layout that day. Free Play is for practice.',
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
              Crossing Blue
            </h1>
            <p className="mt-1 text-[13.5px] text-slate-300">
              A free crossing arcade game — five lanes, one river, five end zones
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
              href="/games/crossing-blue-gameday.html"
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
        src="/games/crossing-blue-gameday.html"
        title="Crossing Blue — free crossing arcade game"
        className="block h-[calc(100vh-140px)] min-h-[620px] w-full border-0"
      />

      <section className="border-t border-[var(--line)] bg-white">
        <div className="container-page max-w-3xl py-12">
          <h2 className="font-display text-[24px] font-bold text-navy">About the game</h2>
          <p className="mt-3 text-[16px] leading-relaxed text-slate-700">
            Crossing Blue is a <strong>free crossing arcade game</strong> that runs in this page.
            Five lanes of rival game-day traffic first, then a river you cannot swim — you get
            across it by riding logs and the backs of turtles, and you have until kickoff to fill
            all five end zones.
          </p>
          <p className="mt-4 text-[16px] leading-relaxed text-slate-700">
            The river is the half that catches people. A turtle showing an{' '}
            <strong>amber shell</strong> is about to dive, and from a lane away it looks much
            like one that is staying put. Reading the platforms a beat before you need them is
            the whole skill.
          </p>

          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <Feature icon={<Car size={18} />} title="Rival traffic">
              Compacts, pickups, buses and the odd truck, in colours you will recognise, moving
              at speeds that stop lining up neatly after round one.
            </Feature>
            <Feature icon={<Waves size={18} />} title="The Huron crossing">
              Logs that carry you and turtles that do not always. Amber means it is going under,
              and the far bank does not wait.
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
            How does scoring work?
          </h2>
          <p className="mt-3 text-[16px] leading-relaxed text-slate-700">
            Ten points for every new row you reach going forward — so hesitating costs you
            nothing but going backwards earns you nothing. Five hundred for an end zone, a bonus
            for whatever time was left on it, and a thousand once all five are filled. The golden
            football is worth another three hundred, if the traffic lets you have it.
          </p>

          <h2 className="mt-10 font-display text-[22px] font-bold text-navy">
            Is it free? Do I need to download anything?
          </h2>
          <p className="mt-3 text-[16px] leading-relaxed text-slate-700">
            Free, and it plays right here — nothing to download or install. Play signed out and
            your scores stay in this browser; signing in is what puts a run on the global board.
          </p>

          <h2 className="mt-10 font-display text-[22px] font-bold text-navy">
            What are the four modes?
          </h2>
          <p className="mt-3 text-[16px] leading-relaxed text-slate-700">
            Classic gives you three lives across four game-day crossings. Rush Hour thickens the
            traffic and leaves less room to wait. Daily Challenge hands everyone the same starting
            layout for the day, which makes it the only mode where two scores are strictly
            comparable. Free Play is for learning the river, which is why the leaderboard leaves
            it alone.
          </p>

          <p className="mt-8 text-[13px] leading-relaxed text-slate-400">
            An original Victors&rsquo; Desk arcade game. The traffic is invented and nothing here
            is affiliated with or endorsed by any school.{' '}
            <Link href="/games/maize-maze-rivals" className="font-semibold text-navy-500 underline decoration-maize decoration-2 underline-offset-2">
              Maize Maze
            </Link>{' '}
            is its companion, and{' '}
            <Link href="/games" className="font-semibold text-navy-500 underline decoration-maize decoration-2 underline-offset-2">
              the rest of the arcade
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
