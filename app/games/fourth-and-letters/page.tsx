import Link from 'next/link';
import { SITE, SITE_URL } from '@/lib/constants';
import { ArrowLeft, Maximize2, Type, Flag, Medal } from 'lucide-react';

/*
 * Fourth & Letters.
 *
 * Written from the game as it actually plays, not from its title. The page
 * around the iframe is the only part a search engine can read, so the copy
 * answers the questions people type rather than describing the screenshot.
 */

const TITLE = "Fourth & Letters — Free College Football Word Game";
const DESCRIPTION =
  "Free college football word game in your browser. A hidden answer, a scouting report for a clue, and a field to drive down — every right letter moves the ball, every wrong one is a strike. Three modes, hundreds of answers, no download.";

export const metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
      "college football word game",
      "football word game free",
      "free word guessing game",
      "hangman style word game online",
      "sports word game browser",
      "college football trivia game online",
      "word game no download",
      "free word game no account"
  ],
  alternates: { canonical: '/games/fourth-and-letters' },
  openGraph: {
    title: "Fourth & Letters — Free College Football Word Game",
    description: "Guess the letters, drive the ball downfield, and watch the strikes. A free college football word game in your browser.",
    url: '/games/fourth-and-letters',
    type: 'website',
  },
};

export default function FourthAndLettersPage() {
  const url = `${SITE_URL}/games/fourth-and-letters`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'VideoGame',
        name: "Fourth & Letters",
        description: "A letter-guessing word game built around college football. Each round hides an answer and gives a scouting report as the clue; correct letters advance the ball downfield and wrong ones cost a strike. Categories and difficulty are selectable, and three modes vary how many strikes you get.",
        url,
        genre: ["Word","Trivia"],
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
            name: "Is this word game free?",
            acceptedAnswer: { '@type': 'Answer', text: "Free, in the browser, nothing to download. An account only matters if you want your score on the global leaderboard." },
          },
          {
            '@type': 'Question',
            name: "How many wrong guesses do I get?",
            acceptedAnswer: { '@type': 'Answer', text: "Depends on the mode: six in Classic, nine in Casual, four in Sudden Death. A wrong letter, a wrong full answer, and a hint each cost one." },
          },
          {
            '@type': 'Question',
            name: "Do hints really cost a strike?",
            acceptedAnswer: { '@type': 'Answer', text: "They do. A hint reveals one new letter and takes a strike with it, which is the trade the game is built around — it is rarely worth it early and often worth it late." },
          },
          {
            '@type': 'Question',
            name: "What are the categories?",
            acceptedAnswer: { '@type': 'Answer', text: "Players, coaches, stadiums, rivalries and seasons from across college football — Michigan included, but Alabama, Ohio State, Georgia, Notre Dame, Texas and USC just as much. Difficulty reflects how much football you know, not how fast you type." },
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
              Fourth &amp; Letters
            </h1>
            <p className="mt-1 text-[13.5px] text-slate-300">
              Read the scouting report, guess the letters, move the chains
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
              href="/games/fourth-and-letters.html"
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
        src="/games/fourth-and-letters.html"
        title="Fourth & Letters — read the scouting report, guess the letters, move the chains"
        className="block h-[calc(100vh-140px)] min-h-[620px] w-full border-0"
      />

      <section className="border-t border-[var(--line)] bg-white">
        <div className="container-page max-w-3xl py-12">
          <h2 className="font-display text-[24px] font-bold text-navy">About the game</h2>
          <p className="mt-3 text-[16px] leading-relaxed text-slate-700" dangerouslySetInnerHTML={{ __html: "Fourth & Letters is a <strong>free word game</strong> with a football problem. There is a hidden answer, a scouting report to point you at it, and a field across the top of the screen. Guess a letter: if it is in there, every copy of it appears and the ball moves." }} />
          <p className="mt-4 text-[16px] leading-relaxed text-slate-700" dangerouslySetInnerHTML={{ __html: "Miss, and it is a strike. Guess the whole answer wrong, also a strike. And the hint that reveals a letter for you <strong>costs one too</strong>, which is the decision the game actually turns on — an expensive letter now, or a guess you are not sure about." }} />

          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <Feature icon={<Type size={18} />} title="Letter by letter">
              Type or tap. A correct letter reveals every instance of it at once, so a common letter can open the whole answer.
            </Feature>
            <Feature icon={<Flag size={18} />} title="Three modes">
              Classic gives you six strikes, Casual nine, and Sudden Death four. Pick a category and a difficulty, or leave both on all.
            </Feature>
            <Feature icon={<Medal size={18} />} title="On the board">
              Sign in and your high score and best streak go on the global leaderboard with everyone else’s.
            </Feature>
          </div>

          <h2 className="mt-12 font-display text-[22px] font-bold text-navy">
            How does the scoring work?
          </h2>
          <p className="mt-3 text-[16px] leading-relaxed text-slate-700">
            Points for solving, more for solving with strikes to spare, and a streak that builds as long as you keep winning possessions. The career ledger underneath tracks wins, losses, best streak and high score across every session in this browser.
          </p>
          <h2 className="mt-10 font-display text-[22px] font-bold text-navy">
            What is the scouting report?
          </h2>
          <p className="mt-3 text-[16px] leading-relaxed text-slate-700">
            The clue. It describes the answer the way a scout would — what the person or thing did, when, and what it was known for — without naming it. Difficulty controls how much it gives you.
          </p>
          <h2 className="mt-10 font-display text-[22px] font-bold text-navy">
            Which mode goes on the leaderboard?
          </h2>
          <p className="mt-3 text-[16px] leading-relaxed text-slate-700">
            All of them feed the same two boards: high score and best streak. Sudden Death with four strikes is the hard way to build either, which is rather the point.
          </p>

          <p className="mt-8 text-[13px] leading-relaxed text-slate-400">
            An original Victors’ Desk word game. Independent and fan-made; not affiliated with or endorsed by the University of Michigan. Next door:{' '}
            <Link href="/games/maize-blue-crossword" className="font-semibold text-navy-500 underline decoration-maize decoration-2 underline-offset-2">
              the Crossword Club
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
