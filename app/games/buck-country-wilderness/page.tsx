import Link from 'next/link';
import { SITE, SITE_URL } from '@/lib/constants';
import { ArrowLeft, Maximize2, Crosshair, Map, Trophy, Medal } from 'lucide-react';

/*
 * Buck Country: Wilderness.
 *
 * Written for a different search than the rest of the arcade. The other games
 * compete on "college football game with real teams" and similar, where the
 * qualifier is what makes the page findable. Nobody searches for a hunting
 * game that way — the volume sits on "deer hunting game", "free hunting game"
 * and "hunting game no download", and the distinguishing claims are that it
 * is free, runs in the browser, and needs no account. So those lead.
 *
 * "Retro" and "pixel art" are in the copy because they are accurate (a 480x270
 * canvas scaled by whole numbers) and because they match how people look for
 * this kind of game when what they actually want is Duck Hunt.
 *
 * No ScoreSyncBadge here, unlike the career sims: this keeps scores and
 * trophies in localStorage on the one browser, like the other arcade games.
 */

const TITLE = 'Buck Country: Wilderness — Free Deer Hunting Game, No Download';
const DESCRIPTION =
  'Free deer hunting game you play in your browser. Click the bucks before they reach the '
  + 'treeline and leave the does alone. Sixteen hunting grounds, four modes, eleven trophies. '
  + 'No download and no account.';

export const metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    'deer hunting game',
    'free deer hunting game',
    'hunting game no download',
    'browser hunting game',
    'online hunting game',
    'retro hunting game',
    'pixel art hunting game',
    'buck hunting game',
    'deer hunting game online free',
  ],
  alternates: { canonical: '/games/buck-country-wilderness' },
  openGraph: {
    title: 'Buck Country: Wilderness — Free Deer Hunting Game',
    description:
      'Spot the antlers and shoot before they reach the treeline. Does are off-limits. Five '
      + 'hunting grounds and four modes, free in your browser.',
    url: '/games/buck-country-wilderness',
    type: 'website',
  },
};

export default function BuckCountryPage() {
  const url = `${SITE_URL}/games/buck-country-wilderness`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'VideoGame',
        name: 'Buck Country: Wilderness',
        alternateName: 'Buck Country — free deer hunting game',
        description:
          'A retro pixel-art deer hunting game played in the browser. Shoot bucks before they '
          + 'reach cover, avoid the does, and build a hit streak worth up to five times points '
          + 'across sixteen hunting grounds and four modes.',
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
            name: 'Is this deer hunting game free, and do I need to download it?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'It is free and runs in the page. Nothing to download or install, and no '
                + 'account needed — your scores and trophies are kept in your own browser.',
            },
          },
          {
            '@type': 'Question',
            name: 'What happens if you shoot a doe?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Does are off-limits. Hitting one resets your hit streak, and in Endless it '
                + 'ends the run outright. Only bucks count, so look for the antlers before you '
                + 'click.',
            },
          },
          {
            '@type': 'Question',
            name: 'What are the game modes?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Four. Classic is a tour of eight hunts with two bonus stages. Daily gives '
                + 'everyone the same tour and the same targets on a given date. Endless runs '
                + 'until one buck escapes or you hit a doe. Free Hunt lets you pick any of the '
                + 'sixteen hunting grounds and practise.',
            },
          },
          {
            '@type': 'Question',
            name: 'Can you play against a friend?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Yes, by challenge link. Share the code and your friend gets exactly the '
                + 'same tour and the same targets, so the scores are comparable.',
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
              Buck Country: Wilderness
            </h1>
            <p className="mt-1 text-[13.5px] text-slate-300">
              A free deer hunting game — spot the antlers, and leave the does alone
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
              href="/games/buck-country-wilderness.html"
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
        src="/games/buck-country-wilderness.html"
        title="Buck Country: Wilderness — free deer hunting game"
        className="block h-[calc(100vh-140px)] min-h-[620px] w-full border-0"
      />

      <section className="border-t border-[var(--line)] bg-white">
        <div className="container-page max-w-3xl py-12">
          <h2 className="font-display text-[24px] font-bold text-navy">About the game</h2>
          <p className="mt-3 text-[16px] leading-relaxed text-slate-700">
            Buck Country is a <strong>free deer hunting game</strong> that runs in this page —
            retro pixel art, drawn on a small canvas and blown up so every pixel stays square.
            Bucks break from cover and cross the clearing; you click or tap them before they reach
            the treeline. <strong>Does are off-limits.</strong>
          </p>
          <p className="mt-4 text-[16px] leading-relaxed text-slate-700">
            Three shots a reload, and consecutive bucks build a multiplier up to five times. A
            miss only costs you the shot — a doe costs you the streak. The terrain is not
            decoration either: rocks, trunks and brush stop a bullet, so a clear sightline is
            worth waiting for.
          </p>

          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <Feature icon={<Map size={18} />} title="Sixteen hunting grounds">
              Ridges, hollows, pine valleys, frozen creeks and open meadows — each with its own
              light, weather and cover to shoot around.
            </Feature>
            <Feature icon={<Crosshair size={18} />} title="Four modes">
              A classic eight-hunt tour, a daily tour everyone shares, an unforgiving Endless, and
              Free Hunt to practise anywhere.
            </Feature>
            <Feature icon={<Trophy size={18} />} title="Eleven trophies">
              From First Buck to Iron Hunter and the one-percent Lucky Rabbit. Sign in and a
              finished run also goes on the{' '}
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
            Free, and it plays right here. Nothing to download, nothing to install, and no account
            needed. Your scores and your trophy cabinet are saved in this browser, so they will be
            waiting next time on this device.
          </p>

          <h2 className="mt-10 font-display text-[22px] font-bold text-navy">
            What happens if you shoot a doe?
          </h2>
          <p className="mt-3 text-[16px] leading-relaxed text-slate-700">
            Your streak resets, and in Endless the run is over. It is the one rule the whole game
            turns on: the antlers are the difference between a target and a mistake, and at speed
            they are easy to miss.
          </p>

          <h2 className="mt-10 font-display text-[22px] font-bold text-navy">
            Playing against someone else
          </h2>
          <p className="mt-3 text-[16px] leading-relaxed text-slate-700">
            Every tour can be shared as a challenge link. Send the code and the other person gets
            the same grounds, the same bucks and the same order, which is the only way a score
            comparison means anything. The Daily does the same thing for everybody at once.
          </p>

          <p className="mt-8 text-[13px] leading-relaxed text-slate-400">
            An original Victors&rsquo; Desk arcade game. Fictional animals, fictional places, no
            real hunting involved. Looking for the sports ones instead?{' '}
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
