import Link from 'next/link';
import { SITE, SITE_URL } from '@/lib/constants';
import { ArrowLeft, Maximize2, Map, Footprints, Trophy } from 'lucide-react';

/*
 * Wolverine Quest.
 *
 * Off the global leaderboard on purpose, like Maize Dash: it tracks which
 * levels you have completed rather than a score from one run, so it has
 * nothing to put on a board that ranks a single attempt. Explained on the
 * page rather than left as a silent omission.
 */

const TITLE = 'Wolverine Quest — Free Pixel-Art Platformer, No Download';
const DESCRIPTION =
  'Free pixel-art platformer in your browser. Twenty-five courses across five worlds, and the exit stays shut until you have collected every football on the level. No download and no account.';

export const metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
      "pixel art platformer",
      "free platformer browser game",
      "run and jump game online",
      "retro platform game no download",
      "level based platformer",
      "michigan game",
      "free browser adventure game",
      "wolverine game"
  ],
  alternates: { canonical: '/games/wolverine-quest' },
  openGraph: {
    title: 'Wolverine Quest — Free Pixel-Art Platformer',
    description: 'Worlds to cross, one jump at a time. Free in your browser.',
    url: '/games/wolverine-quest',
    type: 'website',
  },
};

export default function Page() {
  const url = `${SITE_URL}/games/wolverine-quest`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'VideoGame',
        name: 'Wolverine Quest',
        description: "A pixel-art platformer played in the browser. Twenty-five courses across five worlds, each requiring every football on the level to be collected before the exit opens, with progress recorded course by course.",
        url,
        genre: ["Platform","Adventure","Arcade"],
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
            name: "Is progress saved?",
            acceptedAnswer: { '@type': 'Answer', text: "Yes, level by level, in this browser. You can leave a level unfinished and come back to it, and the world map shows what you have cleared." },
          },
          {
            '@type': 'Question',
            name: "Is it on the global leaderboard?",
            acceptedAnswer: { '@type': 'Answer', text: "No. It records level completion rather than a score from one run, and the global board ranks a single best run. Its progress lives in the game itself." },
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
              Wolverine Quest
            </h1>
            <p className="mt-1 text-[13.5px] text-slate-300">
              A free pixel-art platformer — worlds to cross, one jump at a time
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href="/games/wolverine-quest.html"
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
        src="/games/wolverine-quest.html"
        title="Wolverine Quest — free pixel-art platformer"
        className="block h-[calc(100vh-140px)] min-h-[620px] w-full border-0"
      />

      <section className="border-t border-[var(--line)] bg-white">
        <div className="container-page max-w-3xl py-12">
          <h2 className="font-display text-[24px] font-bold text-navy">About the game</h2>
          <p className="mt-3 text-[16px] leading-relaxed text-slate-700">
            Wolverine Quest is a <strong>free pixel-art platformer</strong> that runs in this page. Twenty-five courses across five worlds, and a wolverine who gets through them by running and jumping and occasionally by learning the hard way.
          </p>
          <p className="mt-4 text-[16px] leading-relaxed text-slate-700">
            Progress is recorded level by level, so a level you cannot finish today is still waiting exactly where you left it. There is a world select and an all-levels map, and nothing is locked behind beating something else first.
          </p>

          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <Feature icon={<Map size={18} />} title="25 courses, 5 worlds">
              Pick a world, pick a course. The map shows everything you have cleared and everything you have not.
            </Feature>
            <Feature icon={<Footprints size={18} />} title="Every football, or no exit">
              The way out stays shut until you have collected all of them, so the whole course has to be solved rather than survived.
            </Feature>
            <Feature icon={<Trophy size={18} />} title="Completion, not score">
              There is nothing to rank here, and that is the point: finishing a level is the whole reward.
            </Feature>
          </div>

          <h2 className="mt-10 font-display text-[22px] font-bold text-navy">
            Is it free? Do I need to download anything?
          </h2>
          <p className="mt-3 text-[16px] leading-relaxed text-slate-700">
            Free, and it plays right here — nothing to download or install, and no account needed. Your progress through the levels is saved in this browser.
          </p>

          <h2 className="mt-10 font-display text-[22px] font-bold text-navy">
            Why isn&rsquo;t this one on the leaderboard?
          </h2>
          <p className="mt-3 text-[16px] leading-relaxed text-slate-700">
            Because it does not keep a score. The <Link href="/games/leaderboard" className="font-semibold text-navy-500 underline decoration-maize decoration-2 underline-offset-2">global board</Link> ranks the best single run, and this game records which levels you have completed instead. A &ldquo;levels cleared&rdquo; table would reward persistence where every other board rewards one good attempt, so it is left off — the same call made for <Link href="/games/maize-dash-10" className="font-semibold text-navy-500 underline decoration-maize decoration-2 underline-offset-2">Maize Dash</Link>.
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
