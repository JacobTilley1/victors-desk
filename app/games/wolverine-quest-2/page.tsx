import Link from 'next/link';
import { SITE, SITE_URL } from '@/lib/constants';
import { ArrowLeft, Maximize2, Globe2, Footprints, Swords } from 'lucide-react';

/*
 * Wolverine Quest 2: Worldwide.
 *
 * Off the global leaderboard for the same reason as the first game and Maize
 * Dash: it records which of the 48 courses you have cleared, not a score from
 * a single run, so it has nothing to put on a board that ranks one attempt.
 * Said on the page rather than left as a silent omission, since every other
 * cabinet carries a Leaderboard button.
 *
 * The numbers here come from the game's own footer — "48 original courses •
 * 8 worlds • Collect EVERY football to unlock the exit" — rather than from a
 * guess. The first game's page was written before that was checked and had
 * to be corrected afterwards.
 */

const TITLE = 'Wolverine Quest 2: Worldwide — Free Pixel-Art Platformer, No Download';
const DESCRIPTION =
  'Free pixel-art platformer in your browser. 48 courses across 8 worlds, a boss at the end '
  + 'of each, no checkpoints, and no exit until every football on the level is collected. No '
  + 'download and no account.';

export const metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    'pixel art platformer',
    'free platformer browser game',
    'run and jump game online',
    'retro platform game no download',
    'level based platformer',
    'platformer with bosses',
    'free browser adventure game',
    'wolverine game',
  ],
  alternates: { canonical: '/games/wolverine-quest-2' },
  openGraph: {
    title: 'Wolverine Quest 2: Worldwide — Free Pixel-Art Platformer',
    description:
      'Eight countries, 48 courses, a boss in every world and no checkpoints anywhere. Free '
      + 'in your browser.',
    url: '/games/wolverine-quest-2',
    type: 'website',
  },
};

export default function Page() {
  const url = `${SITE_URL}/games/wolverine-quest-2`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'VideoGame',
        name: 'Wolverine Quest 2: Worldwide',
        alternateName: 'Wolverine Quest 2 — free pixel-art platformer',
        description:
          'A pixel-art platformer played in the browser. Forty-eight courses across eight '
          + 'world locations, six to a world with a boss arena at the end of each, no '
          + 'checkpoints, and an exit that stays shut until every football on the course has '
          + 'been collected.',
        url,
        genre: ['Platform', 'Adventure', 'Arcade'],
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
            name: 'Is it free, and do I need to download anything?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'It is free and runs in the page. Nothing to download or install, and no '
                + 'account needed. Your progress through the courses is saved in this browser.',
            },
          },
          {
            '@type': 'Question',
            name: 'How many levels are there?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Forty-eight courses across eight worlds — New York City, Mexico, China, '
                + 'Japan, the United Kingdom, the Brazilian Amazon, Egypt and Greece — six to '
                + 'a world, with a boss arena closing each one.',
            },
          },
          {
            '@type': 'Question',
            name: 'Why can I not reach the exit?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Because a football is still out there. The exit stays shut until every '
                + 'football on the course has been collected, which is what turns each level '
                + 'from a race into a search.',
            },
          },
          {
            '@type': 'Question',
            name: 'Are there checkpoints?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'No. Each course is run from the start every time, so a mistake near the '
                + 'end costs the whole attempt.',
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
              Wolverine Quest 2: Worldwide
            </h1>
            <p className="mt-1 text-[13.5px] text-slate-300">
              A free pixel-art platformer — 48 courses, 8 worlds, no checkpoints
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href="/games/wolverine-quest-2.html"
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
        src="/games/wolverine-quest-2.html"
        title="Wolverine Quest 2: Worldwide — free pixel-art platformer"
        className="block h-[calc(100vh-140px)] min-h-[620px] w-full border-0"
      />

      <section className="border-t border-[var(--line)] bg-white">
        <div className="container-page max-w-3xl py-12">
          <h2 className="font-display text-[24px] font-bold text-navy">About the game</h2>
          <p className="mt-3 text-[16px] leading-relaxed text-slate-700">
            Wolverine Quest 2 is a <strong>free pixel-art platformer</strong> that runs in this
            page, and the sequel to{' '}
            <Link href="/games/wolverine-quest" className="font-semibold text-navy-500 underline decoration-maize decoration-2 underline-offset-2">
              Wolverine Quest
            </Link>
            . The expedition goes abroad this time — <strong>48 courses across 8 worlds</strong>,
            six to a world, each one closing with a boss arena.
          </p>
          <p className="mt-4 text-[16px] leading-relaxed text-slate-700">
            The rule that made the first one work is intact: <strong>the exit will not open
            until you have every football on the course</strong>. That turns each level from a
            dash to the right-hand side into a search of the whole thing, usually including the
            bit you would rather not go back to.
          </p>

          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <Feature icon={<Globe2 size={18} />} title="Eight worlds">
              New York City, Mexico, China, Japan, the United Kingdom, the Amazon, Egypt and
              Greece — six courses in each, and they do not play alike.
            </Feature>
            <Feature icon={<Swords size={18} />} title="A boss per world">
              Every world ends in an arena rather than another traversal course, so finishing
              one feels like finishing something.
            </Feature>
            <Feature icon={<Footprints size={18} />} title="No checkpoints">
              Each course runs from the start every time. A mistake at the far end costs the
              whole attempt, and the clear you eventually get is a clean one.
            </Feature>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-1">
            <Feature icon={<Globe2 size={18} />} title="Field notes between courses">
              Each trip out shows a short geography or culture note about where you are going —
              the Bronx being the only borough mostly on the mainland, jazz in Harlem in the
              twenties. A small thing, and the reason the loading screen is worth reading.
            </Feature>
          </div>

          <h2 className="mt-12 font-display text-[22px] font-bold text-navy">
            Is it free? Do I need to download anything?
          </h2>
          <p className="mt-3 text-[16px] leading-relaxed text-slate-700">
            Free, and it plays right here — nothing to download or install, and no account
            needed. Which courses you have cleared is saved in this browser, so the world map
            fills in as you go.
          </p>

          <h2 className="mt-10 font-display text-[22px] font-bold text-navy">
            Why can&rsquo;t I reach the exit?
          </h2>
          <p className="mt-3 text-[16px] leading-relaxed text-slate-700">
            There is a football you have missed. The exit stays shut until the course is empty of
            them, and they are deliberately not placed on the safe line — the hard route and the
            complete route are usually the same route.
          </p>

          <h2 className="mt-10 font-display text-[22px] font-bold text-navy">
            Why isn&rsquo;t this one on the leaderboard?
          </h2>
          <p className="mt-3 text-[16px] leading-relaxed text-slate-700">
            Because it does not keep a score. The{' '}
            <Link href="/games/leaderboard" className="font-semibold text-navy-500 underline decoration-maize decoration-2 underline-offset-2">
              global board
            </Link>{' '}
            ranks the best single run, and this records which of the 48 courses you have cleared
            instead. A &ldquo;courses cleared&rdquo; table would reward persistence where every
            other board rewards one good attempt — the same call made for the first game and for{' '}
            <Link href="/games/maize-dash-10" className="font-semibold text-navy-500 underline decoration-maize decoration-2 underline-offset-2">
              Maize Dash
            </Link>
            .
          </p>

          <p className="mt-8 text-[13px] leading-relaxed text-slate-400">
            An original Victors&rsquo; Desk arcade game — every course, sprite and boss made
            here. Not affiliated with or endorsed by any school.{' '}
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
