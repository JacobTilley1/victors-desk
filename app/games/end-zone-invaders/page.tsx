import Link from 'next/link';
import { SITE, SITE_URL } from '@/lib/constants';
import { ArrowLeft, Maximize2, Shield, Zap, Trophy, Medal } from 'lucide-react';

/*
 * End Zone Invaders.
 *
 * Unlike Stadium Climb, the name stays. "Invaders" is an ordinary English
 * noun and the mark is "Space Invaders"; the two share one generic word and
 * nothing else. "Kong" was the opposite case — a distinctive, invented word
 * with no independent meaning, attached to the same genre as the game it
 * came from. Worth not flattening the difference: renaming on reflex every
 * time a genre has a famous ancestor would mean never naming anything.
 *
 * Search-wise the useful phrases are the genre ones — retro shooter, wave
 * shooter, arcade shooter — which is what the title and copy lead with.
 */

const TITLE = 'End Zone Invaders — Free Retro Arcade Shooter, No Download';
const DESCRIPTION =
  'Free retro arcade shooter in your browser. Rival formations advance on your end zone and '
  + 'you throw footballs to hold the line. Collect upgrades, fill the blitz meter, pick your '
  + 'stadium. No download and no account.';

export const metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    'retro arcade shooter',
    'free arcade shooter browser',
    'wave shooter game online',
    'formation shooter game',
    'browser arcade game no download',
    'retro space shooter style game',
    'michigan game',
    'daily arcade challenge',
  ],
  alternates: { canonical: '/games/end-zone-invaders' },
  openGraph: {
    title: 'End Zone Invaders — Free Retro Arcade Shooter',
    description:
      'Hold the line. Throw footballs through the advancing rival formations before they '
      + 'reach the end zone. Free in your browser.',
    url: '/games/end-zone-invaders',
    type: 'website',
  },
};

export default function EndZoneInvadersPage() {
  const url = `${SITE_URL}/games/end-zone-invaders`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'VideoGame',
        name: 'End Zone Invaders',
        alternateName: 'End Zone Invaders — free retro arcade shooter',
        description:
          'A retro wave shooter set on a football field. Rival formations advance toward your '
          + 'end zone in rows; you throw footballs up through them, collect upgrades and fill '
          + 'a blitz meter, across four modes and a choice of starting stadium.',
        url,
        genre: ['Arcade', 'Shooter', 'Action'],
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
            name: 'Is this arcade shooter free, and do I need to download it?',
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
              text: 'Keyboard or touchscreen. Move along your own goal line and throw footballs '
                + 'up into the advancing formation. Let a drive reach the end zone and it costs '
                + 'you a life.',
            },
          },
          {
            '@type': 'Question',
            name: 'What is the blitz meter?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'It fills as you connect. A full meter triggers a blitz, which is how a '
                + 'drive that has got too close gets cleared. Upgrades drop as you play and '
                + 'stack with it.',
            },
          },
          {
            '@type': 'Question',
            name: 'What are the modes?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Four. Classic gives you three lives and unlimited drives. Rival Rush gives '
                + 'you one life and faster rivals. Daily Drive is the same seed for everyone '
                + 'that day. Free Play is a five-drive exhibition.',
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
              End Zone Invaders
            </h1>
            <p className="mt-1 text-[13.5px] text-slate-300">
              A free retro arcade shooter — hold the line, drive after drive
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
              href="/games/end-zone-invaders.html"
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
        src="/games/end-zone-invaders.html"
        title="End Zone Invaders — free retro arcade shooter"
        className="block h-[calc(100vh-140px)] min-h-[620px] w-full border-0"
      />

      <section className="border-t border-[var(--line)] bg-white">
        <div className="container-page max-w-3xl py-12">
          <h2 className="font-display text-[24px] font-bold text-navy">About the game</h2>
          <p className="mt-3 text-[16px] leading-relaxed text-slate-700">
            End Zone Invaders is a <strong>free retro arcade shooter</strong> that runs in this
            page. Rival formations come down the field at you in rows, and you hold your own
            goal line and throw footballs up through them. Let a drive reach the end zone and it
            costs you a life.
          </p>
          <p className="mt-4 text-[16px] leading-relaxed text-slate-700">
            The pressure is that the formation gets faster as it thins out, so the last few of
            any drive are the hardest — the same cruel arithmetic the whole genre runs on. The
            blitz meter is your way out of a drive that has got too close.
          </p>

          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <Feature icon={<Shield size={18} />} title="Pick your stadium">
              Start in Ann Arbor or somewhere else. The choice changes what you are looking at
              while the line slowly fails to hold.
            </Feature>
            <Feature icon={<Zap size={18} />} title="Upgrades and blitz">
              Upgrades drop as you connect, and a full meter triggers a blitz. Saving it is
              usually better than spending it, right up until it is not.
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
            Keyboard or touchscreen — it works on a phone. Move along the goal line, throw up
            into the formation, and collect what drops. Everything else is deciding when to
            spend the blitz.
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
            Classic gives you three lives and drives that keep coming. Rival Rush gives you one
            life and quicker rivals. Daily Drive hands everyone the same seed for the day, which
            makes it the mode where two scores mean the same thing. Free Play is a five-drive
            exhibition — which is why the leaderboard leaves that one alone.
          </p>

          <p className="mt-8 text-[13px] leading-relaxed text-slate-400">
            An original Victors&rsquo; Desk arcade game — every sprite, wave and rule built here.
            Not affiliated with or endorsed by any school or any other game.{' '}
            <Link href="/games/stadium-climb" className="font-semibold text-navy-500 underline decoration-maize decoration-2 underline-offset-2">
              Stadium Climb
            </Link>{' '}
            and{' '}
            <Link href="/games/crossing-blue-gameday" className="font-semibold text-navy-500 underline decoration-maize decoration-2 underline-offset-2">
              Crossing Blue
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
