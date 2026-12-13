import Link from 'next/link';
import { SITE, SITE_URL } from '@/lib/constants';
import { ArrowLeft, Maximize2, Car, Gauge, Trophy, Medal } from 'lucide-react';

/*
 * Saturday Speedway.
 *
 * A lane-dodging racer, so the search terms are the genre ones — racing
 * game, traffic dodging, endless racer — which is where the volume is and
 * which borrows nothing from anyone.
 *
 * The one genuinely unusual thing about this game, and worth saying plainly
 * rather than burying: it has no practice mode. All three of its modes are
 * the same test, so all three are ranked on the leaderboard, which is not
 * true of any other cabinet here.
 */

const TITLE = 'Saturday Speedway — Free Retro Racing Game, No Download';
const DESCRIPTION =
  'Free retro racing game in your browser. Dodge traffic and road hazards on the way to '
  + 'kickoff, collect footballs and climb toward 300 MPH. Four cars, three modes, no download '
  + 'and no account.';

export const metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    'retro racing game',
    'free racing game browser',
    'traffic dodging game',
    'endless racer online',
    'arcade racing game no download',
    'lane dodging game',
    'michigan game',
    'daily racing challenge',
  ],
  alternates: { canonical: '/games/saturday-speedway-300' },
  openGraph: {
    title: 'Saturday Speedway — Free Retro Racing Game',
    description:
      'Race to game day. Dodge traffic, collect footballs and push toward 300 MPH. Free in '
      + 'your browser.',
    url: '/games/saturday-speedway-300',
    type: 'website',
  },
};

export default function SaturdaySpeedwayPage() {
  const url = `${SITE_URL}/games/saturday-speedway-300`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'VideoGame',
        name: 'Saturday Speedway',
        alternateName: 'Saturday Speedway — free retro racing game',
        description:
          'A retro lane-dodging racing game. Weave through traffic and road hazards on the '
          + 'drive to a game, collecting footballs as the speed climbs toward 300 MPH. A fifth '
          + 'lane opens after five miles. Four cars and three modes.',
        url,
        genre: ['Arcade', 'Racing', 'Action'],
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
            name: 'Is this racing game free, and do I need to download it?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'It is free and runs in the page. Nothing to download or install, and no '
                + 'account needed to play — signing in only matters if you want a run on the '
                + 'global leaderboard.',
            },
          },
          {
            '@type': 'Question',
            name: 'How fast does it get?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'The speed climbs toward 300 MPH as you go. Five miles in, a fifth lane '
                + 'opens up — which gives you more room and more traffic at the same time.',
            },
          },
          {
            '@type': 'Question',
            name: 'What are the modes?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Three, and all of them count on the leaderboard. Classic ends on one '
                + 'crash. Road Trip gives you three chances. Daily Drive is the same route for '
                + 'everyone that day.',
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
              Saturday Speedway
            </h1>
            <p className="mt-1 text-[13.5px] text-slate-300">
              A free retro racing game — race to game day, all the way to 300 MPH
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
              href="/games/saturday-speedway-300.html"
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
        src="/games/saturday-speedway-300.html"
        title="Saturday Speedway — free retro racing game"
        className="block h-[calc(100vh-140px)] min-h-[620px] w-full border-0"
      />

      <section className="border-t border-[var(--line)] bg-white">
        <div className="container-page max-w-3xl py-12">
          <h2 className="font-display text-[24px] font-bold text-navy">About the game</h2>
          <p className="mt-3 text-[16px] leading-relaxed text-slate-700">
            Saturday Speedway is a <strong>free retro racing game</strong> that runs in this
            page. You are driving to a game and the road does not care. Weave through traffic,
            miss the hazards, pick up footballs, and watch the speedometer climb toward{' '}
            <strong>300 MPH</strong>.
          </p>
          <p className="mt-4 text-[16px] leading-relaxed text-slate-700">
            Five miles in, a fifth lane opens. That sounds like relief and is not — more room
            comes with more traffic, and by then you are moving fast enough that a lane change
            is a decision you make well before you need it.
          </p>

          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <Feature icon={<Car size={18} />} title="Four cars">
              Pick one before you set off. They are yours for the run.
            </Feature>
            <Feature icon={<Gauge size={18} />} title="Up to 300 MPH">
              The speed only goes one way. The fifth lane at five miles is the point where it
              stops being a drive and starts being a problem.
            </Feature>
            <Feature icon={<Trophy size={18} />} title="All three modes rank">
              Unusually, there is no practice mode here — so every run counts on the{' '}
              <Link href="/games/leaderboard" className="font-semibold text-navy-500 underline decoration-maize decoration-2 underline-offset-2">
                global leaderboard
              </Link>
              .
            </Feature>
          </div>

          <h2 className="mt-12 font-display text-[22px] font-bold text-navy">
            Is it free? Do I need to download anything?
          </h2>
          <p className="mt-3 text-[16px] leading-relaxed text-slate-700">
            Free, and it plays right here — nothing to download or install. Play signed out and
            your records stay in this browser; signing in is what puts a run on the global board.
          </p>

          <h2 className="mt-10 font-display text-[22px] font-bold text-navy">
            What are the three modes?
          </h2>
          <p className="mt-3 text-[16px] leading-relaxed text-slate-700">
            Classic ends the moment you crash, which makes a long run genuinely tense rather
            than just long. Road Trip gives you three chances. Daily Drive hands everyone the
            same route for the day, so two scores mean the same thing. Every one of the three is
            ranked — this is the only cabinet in the arcade with nowhere to hide.
          </p>

          <p className="mt-8 text-[13px] leading-relaxed text-slate-400">
            An original Victors&rsquo; Desk arcade game — every sprite, hazard and rule built
            here. Not affiliated with or endorsed by any school.{' '}
            <Link href="/games/crossing-blue-gameday" className="font-semibold text-navy-500 underline decoration-maize decoration-2 underline-offset-2">
              Crossing Blue
            </Link>{' '}
            is the other one about traffic, and{' '}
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
