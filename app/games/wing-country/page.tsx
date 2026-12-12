import Link from 'next/link';
import { SITE, SITE_URL } from '@/lib/constants';
import { ArrowLeft, Maximize2, Crosshair, Map, Trophy, Medal } from 'lucide-react';

/*
 * Wing Country — the duck companion to Buck Country, written for the same
 * kind of search: "duck hunting game", "free hunting game", "no download".
 *
 * The honest hook is the wolverine. The game puts one on the title screen and
 * penalises you for shooting it, which is the only thing here that ties the
 * arcade back to the rest of the site, so it is in the copy rather than
 * buried in the help screen.
 */

const TITLE = 'Wing Country — Free Duck Hunting Game, No Download';
const DESCRIPTION =
  'Free duck hunting game you play in your browser. Two ducks a flight, three shots, golden '
  + 'ducks worth 1,500 and eight wetlands to work through. No download and no account.';

export const metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    'duck hunting game',
    'free duck hunting game',
    'hunting game no download',
    'browser hunting game',
    'online duck shooting game',
    'retro duck hunt game',
    'pixel art hunting game',
    'duck hunting game online free',
  ],
  alternates: { canonical: '/games/wing-country' },
  openGraph: {
    title: 'Wing Country — Free Duck Hunting Game',
    description:
      'Two ducks a flight and three shots to take them. Eight wetlands, four modes, golden '
      + 'ducks worth 1,500. Free in your browser.',
    url: '/games/wing-country',
    type: 'website',
  },
};

export default function WingCountryPage() {
  const url = `${SITE_URL}/games/wing-country`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'VideoGame',
        name: 'Wing Country',
        alternateName: 'Wing Country — free duck hunting game',
        description:
          'A retro pixel-art duck hunting game played in the browser. Two ducks a flight and '
          + 'three shots, a streak worth up to five times points, golden ducks, and eight '
          + 'wetlands across four modes.',
        url,
        genre: ['Arcade', 'Shooter', 'Sports'],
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
            name: 'Is this duck hunting game free, and do I need to download it?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'It is free and runs in the page. Nothing to download or install, and no '
                + 'account needed to play — though signing in puts your score on the global '
                + 'leaderboard.',
            },
          },
          {
            '@type': 'Question',
            name: 'How does scoring work?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Each flight sends two ducks and gives you three shots. Consecutive hits '
                + 'build a multiplier up to five times. Golden ducks are rare and worth 1,500 '
                + 'base points before the multiplier.',
            },
          },
          {
            '@type': 'Question',
            name: 'What are the modes?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Four. Classic Hunt is ten rounds of escalating difficulty. Daily Challenge '
                + 'is the same hunt for everyone that day. Endless ends the moment a duck '
                + 'escapes. Free Hunt is a single round at whichever of the eight wetlands you '
                + 'pick.',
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
              Wing Country
            </h1>
            <p className="mt-1 text-[13.5px] text-slate-300">
              A free duck hunting game — two ducks a flight, three shots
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
              href="/games/wing-country.html"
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
        src="/games/wing-country.html"
        title="Wing Country — free duck hunting game"
        className="block h-[calc(100vh-140px)] min-h-[620px] w-full border-0"
      />

      <section className="border-t border-[var(--line)] bg-white">
        <div className="container-page max-w-3xl py-12">
          <h2 className="font-display text-[24px] font-bold text-navy">About the game</h2>
          <p className="mt-3 text-[16px] leading-relaxed text-slate-700">
            Wing Country is a <strong>free duck hunting game</strong> that runs in this page, and
            the companion to{' '}
            <Link href="/games/buck-country-wilderness" className="font-semibold text-navy-500 underline decoration-maize decoration-2 underline-offset-2">
              Buck Country
            </Link>
            . Each flight sends two ducks across the sky and gives you three shots to take them.
            Shots come back between flights, so the pressure is the birds, not the ammunition.
          </p>
          <p className="mt-4 text-[16px] leading-relaxed text-slate-700">
            Consecutive hits build a multiplier up to five times. Golden ducks turn up rarely and
            carry 1,500 base points before that multiplier, so a gold bird caught mid-streak is
            most of a round in one shot. And there is a wolverine down there.{' '}
            <strong>Do not shoot the wolverine.</strong>
          </p>

          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <Feature icon={<Map size={18} />} title="Eight wetlands">
              Marsh Flight, Pine Lake, Flooded Timber, Open Bay, Reed Channel, Frostwater, Storm
              Point and Moonlit Fen — each flies differently.
            </Feature>
            <Feature icon={<Crosshair size={18} />} title="Four modes">
              Ten escalating rounds in Classic, a Daily everyone shares, an Endless that ends on
              one escape, and Free Hunt anywhere you like.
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
            Free, and it plays right here. Nothing to download and nothing to install. You can
            play signed out — your scores stay in this browser — and signing in is only needed to
            put a run on the global board.
          </p>

          <h2 className="mt-10 font-display text-[22px] font-bold text-navy">
            What is the wolverine doing there?
          </h2>
          <p className="mt-3 text-[16px] leading-relaxed text-slate-700">
            Holding two ducks on the title screen and wandering through the reeds during a hunt.
            He is not a target. Shooting him is the one mistake the game will not let you get
            away with, which is the only sensible rule for an arcade attached to{' '}
            <Link href="/" className="font-semibold text-navy-500 underline decoration-maize decoration-2 underline-offset-2">
              a Michigan site
            </Link>
            .
          </p>

          <p className="mt-8 text-[13px] leading-relaxed text-slate-400">
            An original Victors&rsquo; Desk arcade game. Fictional birds, fictional places, no
            real hunting involved.{' '}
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
