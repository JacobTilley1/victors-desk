import Link from 'next/link';
import { SITE, SITE_URL } from '@/lib/constants';
import { ArrowLeft, Maximize2, Globe2, BookOpen, Music, Footprints } from 'lucide-react';

/*
 * Wolverine Quest 2: Worldwide — story edition.
 *
 * The build this page describes added two substantial things to the original
 * release: an eight-chapter story with named characters and cut scenes, and
 * sixteen original music tracks (an exploration theme and a boss theme for
 * each of the eight worlds). The page leads on the story because that is the
 * part nobody else's browser platformer has.
 *
 * Deliberately not spoiled: who the Cartographer is and why he did it. The
 * ending is the best thing in the game and the copy's job is to get someone
 * to the first chapter, not to summarise the last one.
 *
 * Still off the global leaderboard — it records which of the 48 courses you
 * have cleared, not a score from one run. Explained on the page, since every
 * other cabinet carries a Leaderboard button.
 *
 * All the numbers here are read off the game itself rather than guessed: the
 * first version of the original game's page was written from assumption and
 * had to be corrected afterwards.
 */

const TITLE = 'Wolverine Quest 2: Worldwide — Free Story Platformer, No Download';
const DESCRIPTION =
  'Free pixel-art platformer in your browser. An eight-chapter story across 48 courses and 8 '
  + 'world locations, with sixteen original tracks, a guardian ending every world, and no '
  + 'checkpoints anywhere. No download and no account.';

export const metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    'story platformer',
    'pixel art platformer',
    'free platformer browser game',
    'adventure platformer online',
    'retro platform game no download',
    'platformer with bosses',
    'free browser adventure game',
    'wolverine game',
  ],
  alternates: { canonical: '/games/wolverine-quest-2' },
  openGraph: {
    title: 'Wolverine Quest 2: Worldwide — Free Story Platformer',
    description:
      'Someone has stolen Saturday. Eight countries, 48 courses, sixteen original tracks and '
      + 'no checkpoints anywhere. Free in your browser.',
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
        alternateName: 'Wolverine Quest 2 — free story platformer',
        description:
          'A story-driven pixel-art platformer played in the browser. Forty-eight courses '
          + 'across eight world locations, six to a world with a guardian arena closing each, '
          + 'told through an eight-chapter story with an original sixteen-track soundtrack. '
          + 'No checkpoints, and the exit stays shut until every football on the course has '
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
                + 'account needed. Your progress and your place in the story are saved in this '
                + 'browser.',
            },
          },
          {
            '@type': 'Question',
            name: 'What is the story?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'The stadium clock in Ann Arbor has stopped and the band cannot make a '
                + 'sound. Someone calling himself the Cartographer has taken Saturday apart and '
                + 'scattered it across eight countries, each piece held by a guardian. Winston '
                + 'follows a compass with eight empty sockets, told across eight chapters.',
            },
          },
          {
            '@type': 'Question',
            name: 'How many levels are there?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Forty-eight courses across eight worlds — New York City, Mexico, China, '
                + 'Japan, the United Kingdom, the Brazilian Amazon, Egypt and Greece — six to '
                + 'a world, each ending in a guardian arena.',
            },
          },
          {
            '@type': 'Question',
            name: 'Why can I not reach the exit?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Because a football is still out there. The exit stays shut until every '
                + 'football on the course has been collected, which turns each level from a '
                + 'race into a search.',
            },
          },
          {
            '@type': 'Question',
            name: 'Are there checkpoints?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'No. Each course runs from the start every time, so a mistake near the end '
                + 'costs the whole attempt.',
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
              Someone has stolen Saturday — eight countries, 48 courses, no checkpoints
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
        title="Wolverine Quest 2: Worldwide — free story platformer"
        className="block h-[calc(100vh-140px)] min-h-[620px] w-full border-0"
      />

      <section className="border-t border-[var(--line)] bg-white">
        <div className="container-page max-w-3xl py-12">
          <h2 className="font-display text-[24px] font-bold text-navy">About the game</h2>
          <p className="mt-3 text-[16px] leading-relaxed text-slate-700">
            The stadium clock has stopped. The band lifted its horns and nothing came out. In the
            equipment room there is a compass with <strong>eight empty sockets</strong>, and a
            message from someone who signs himself the Cartographer: <em>I have borrowed your
            Saturday. Eight guardians hold its pieces.</em>
          </p>
          <p className="mt-4 text-[16px] leading-relaxed text-slate-700">
            So Winston goes after it, with a courier called Pip who would like it noted that he
            is not a tour guide. <strong>Forty-eight courses across eight countries</strong>, a
            guardian holding a shard at the end of each, and an eight-chapter story that turns
            out to be about something rather sadder than a theft.
          </p>

          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <Feature icon={<BookOpen size={18} />} title="Eight chapters">
              From <em>The Day Saturday Stood Still</em> to <em>A Saturday Worth Letting Go</em>,
              with cut scenes between worlds and a villain whose reasons are worth reaching.
            </Feature>
            <Feature icon={<Music size={18} />} title="Sixteen original tracks">
              Two per world — one for exploring, one for the guardian. Midtown Shuffle and
              Rooftop Rumble in New York, Sandstone Caravan and Wrath of the Pharaoh in Egypt.
            </Feature>
            <Feature icon={<Globe2 size={18} />} title="Eight worlds">
              New York City, Mexico, China, Japan, the United Kingdom, the Amazon, Egypt and
              Greece — six courses each, and they do not play alike.
            </Feature>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Feature icon={<Footprints size={18} />} title="No checkpoints">
              Each course runs from the start every time. A mistake at the far end costs the
              whole attempt, and the clear you eventually get is a clean one.
            </Feature>
            <Feature icon={<Globe2 size={18} />} title="Field notes between courses">
              Every trip out carries a short geography or culture note about where you are
              going — the reason the loading screen is worth reading.
            </Feature>
          </div>

          <h2 className="mt-12 font-display text-[22px] font-bold text-navy">
            Is it free? Do I need to download anything?
          </h2>
          <p className="mt-3 text-[16px] leading-relaxed text-slate-700">
            Free, and it plays right here — nothing to download or install, and no account
            needed. Your place in the story and the courses you have cleared are saved in this
            browser. It is a large game, so give it a moment to load the first time, especially
            on a phone.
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
            Does the story get in the way?
          </h2>
          <p className="mt-3 text-[16px] leading-relaxed text-slate-700">
            It sits between the courses rather than inside them, so the platforming is unchanged
            from the original release: run, jump, collect, and find the exit. If you would rather
            just play, the chapters can be skipped. They are worth not skipping.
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
            instead — a half-filled world map is its own reason to come back. The same call was
            made for{' '}
            <Link href="/games/wolverine-quest" className="font-semibold text-navy-500 underline decoration-maize decoration-2 underline-offset-2">
              the first game
            </Link>{' '}
            and for{' '}
            <Link href="/games/maize-dash-10" className="font-semibold text-navy-500 underline decoration-maize decoration-2 underline-offset-2">
              Maize Dash
            </Link>
            .
          </p>

          <p className="mt-8 text-[13px] leading-relaxed text-slate-400">
            An original Victors&rsquo; Desk arcade game — every course, sprite, chapter and note
            of the soundtrack made here. Not affiliated with or endorsed by any school.{' '}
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
