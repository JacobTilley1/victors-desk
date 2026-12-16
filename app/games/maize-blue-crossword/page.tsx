import Link from 'next/link';
import { SITE, SITE_URL } from '@/lib/constants';
import { ArrowLeft, Maximize2, Grid3x3, BookOpen, Search } from 'lucide-react';

/*
 * Maize & Blue Crossword Club.
 *
 * Written from the game as it actually plays, not from its title. The page
 * around the iframe is the only part a search engine can read, so the copy
 * answers the questions people type rather than describing the screenshot.
 */

const TITLE = "Maize & Blue Crossword Club — Free Michigan Football Crosswords";
const DESCRIPTION =
  "Free Michigan football crosswords in your browser. Twenty-five puzzles and three hundred clues spanning the whole history of the programme. Nothing locked, nothing timed, no download.";

export const metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
      "michigan football crossword",
      "free sports crossword online",
      "college football crossword puzzles",
      "crossword puzzle browser no download",
      "football crossword free",
      "michigan trivia puzzle",
      "free crossword no account",
      "sports crossword collection"
  ],
  alternates: { canonical: '/games/maize-blue-crossword' },
  openGraph: {
    title: "Maize & Blue Crossword Club — Free Michigan Football Crosswords",
    description: "Twenty-five Michigan football crosswords, three hundred clues, all unlocked. Free in your browser.",
    url: '/games/maize-blue-crossword',
    type: 'website',
  },
};

export default function MaizeBlueCrosswordPage() {
  const url = `${SITE_URL}/games/maize-blue-crossword`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'VideoGame',
        name: "Maize & Blue Crossword Club",
        description: "A collection of twenty-five crossword puzzles about Michigan football, three hundred clues in total, covering players, coaches, seasons, rivalries and traditions from the Point-a-Minute era to the present. All puzzles are unlocked and none are timed.",
        url,
        genre: ["Word","Puzzle"],
        gamePlatform: 'Web browser',
        applicationCategory: 'Game',
        operatingSystem: 'Any (web browser)',
        playMode: "SinglePlayer",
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
            name: "Are these crosswords free?",
            acceptedAnswer: { '@type': 'Answer', text: "Free, in the browser, nothing to download and no account. Every puzzle is unlocked from the start." },
          },
          {
            '@type': 'Question',
            name: "How many puzzles are there?",
            acceptedAnswer: { '@type': 'Answer', text: "Twenty-five, with three hundred clues between them, covering Michigan football from the Point-a-Minute era to last season." },
          },
          {
            '@type': 'Question',
            name: "Are the puzzles timed?",
            acceptedAnswer: { '@type': 'Answer', text: "No. There is a clock on screen if you like to know, but nothing depends on it and there is no penalty for a slow solve." },
          },
          {
            '@type': 'Question',
            name: "How are answers written?",
            acceptedAnswer: { '@type': 'Answer', text: "Spaces, punctuation and apostrophes are omitted, so a two-word answer runs together as one string of letters." },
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
              Maize &amp; Blue Crossword Club
            </h1>
            <p className="mt-1 text-[13.5px] text-slate-300">
              25 puzzles, 300 clues, from the Point-a-Minute era to last season
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href="/games/maize-blue-crossword.html"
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
        src="/games/maize-blue-crossword.html"
        title="Maize & Blue Crossword Club — 25 puzzles, 300 clues, from the point-a-minute era to last season"
        className="block h-[calc(100vh-140px)] min-h-[620px] w-full border-0"
      />

      <section className="border-t border-[var(--line)] bg-white">
        <div className="container-page max-w-3xl py-12">
          <h2 className="font-display text-[24px] font-bold text-navy">About the game</h2>
          <p className="mt-3 text-[16px] leading-relaxed text-slate-700" dangerouslySetInnerHTML={{ __html: "Twenty-five <strong>Michigan football crosswords</strong>, three hundred clues between them, every one of them unlocked from the start. The difficulty rating is about how much football you know, not how fast you fill squares — there is no clock pushing you." }} />
          <p className="mt-4 text-[16px] leading-relaxed text-slate-700" dangerouslySetInnerHTML={{ __html: "The library runs chronologically through the programme, so an early puzzle is Yost and the Point-a-Minute teams and a late one is people you watched last autumn. Spaces, punctuation and apostrophes are left out of the answers." }} />

          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <Feature icon={<Grid3x3 size={18} />} title="Twenty-five grids">
              All unlocked, all playable in any order. Arrows move, space flips between across and down, tab jumps to the next clue.
            </Feature>
            <Feature icon={<BookOpen size={18} />} title="Three hundred clues">
              Players, coaches, stadiums, rivalry games, championship seasons and the traditions in between.
            </Feature>
            <Feature icon={<Search size={18} />} title="Check or reveal">
              Check what you have written, or reveal a single letter when a corner has you stuck. Nothing is scored, so neither costs you anything.
            </Feature>
          </div>

          <h2 className="mt-12 font-display text-[22px] font-bold text-navy">
            How hard are they?
          </h2>
          <p className="mt-3 text-[16px] leading-relaxed text-slate-700">
            The rating is knowledge, not speed. An easy puzzle asks about things any Michigan fan knows; a hard one asks about a specific season, a specific line, a specific afternoon. None of them is a speed test and none of them is locked behind another.
          </p>
          <h2 className="mt-10 font-display text-[22px] font-bold text-navy">
            Can I check my answers?
          </h2>
          <p className="mt-3 text-[16px] leading-relaxed text-slate-700">
            Yes. Check marks what you have written, and reveal fills a single letter when one corner is holding up the rest. Nothing is scored, so using either costs you nothing but the satisfaction.
          </p>
          <h2 className="mt-10 font-display text-[22px] font-bold text-navy">
            What do the puzzles cover?
          </h2>
          <p className="mt-3 text-[16px] leading-relaxed text-slate-700">
            The whole programme. Yost and the Point-a-Minute years, the Crisler and Oosterbaan teams, Bo, the Carr era, the national championship sides, the rivalry games, and the seasons recent enough that you remember where you watched them.
          </p>

          <p className="mt-8 text-[13px] leading-relaxed text-slate-400">
            An original Victors’ Desk puzzle collection. Independent and fan-made; not affiliated with or endorsed by the University of Michigan. Next door:{' '}
            <Link href="/games/fourth-and-letters" className="font-semibold text-navy-500 underline decoration-maize decoration-2 underline-offset-2">
              Fourth &amp; Letters
            </Link>,{' '}
            <Link href="/games/guess-the-wolverine" className="font-semibold text-navy-500 underline decoration-maize decoration-2 underline-offset-2">
              Guess the Wolverine
            </Link>,{' '}
            and{' '}
            <Link href="/games" className="font-semibold text-navy-500 underline decoration-maize decoration-2 underline-offset-2">
              the rest of the arcade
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
