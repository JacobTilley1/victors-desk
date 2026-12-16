import Link from 'next/link';
import { SITE, SITE_URL } from '@/lib/constants';
import { ArrowLeft, Maximize2, Shapes, RotateCw, Trophy } from 'lucide-react';

/*
 * Maize Mosaic.
 *
 * Written from the game as it actually plays, not from its title. The page
 * around the iframe is the only part a search engine can read, so the copy
 * answers the questions people type rather than describing the screenshot.
 */

const TITLE = "Maize Mosaic — Free Shape Fitting Puzzle Game, 30 Boards";
const DESCRIPTION =
  "Free drag-and-drop shape fitting puzzle in your browser. Thirty boards, from quick warmups to genuinely hard, and exactly one way the pieces fit. No reflections, no clock, no download.";

export const metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
      "shape fitting puzzle game",
      "polyomino puzzle online free",
      "drag and drop puzzle game",
      "tiling puzzle browser",
      "free logic puzzle no download",
      "block fitting puzzle online",
      "tetromino puzzle game free",
      "relaxing puzzle game browser"
  ],
  alternates: { canonical: '/games/maize-mosaic' },
  openGraph: {
    title: "Maize Mosaic — Free Shape Fitting Puzzle Game, 30 Boards",
    description: "Thirty shape-fitting boards. Drag, rotate, fit every square. Free in your browser, no clock.",
    url: '/games/maize-mosaic',
    type: 'website',
  },
};

export default function MaizeMosaicPage() {
  const url = `${SITE_URL}/games/maize-mosaic`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'VideoGame',
        name: "Maize Mosaic",
        description: "A tiling puzzle. Each of thirty boards comes with a set of irregular shapes that cover it exactly once, with no overlaps and no gaps. Pieces can be dragged and rotated but not reflected, and there is no time limit.",
        url,
        genre: ["Puzzle","Strategy"],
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
            name: "Is this puzzle game free?",
            acceptedAnswer: { '@type': 'Answer', text: "Free, in the browser, nothing to download and no account needed." },
          },
          {
            '@type': 'Question',
            name: "How many puzzles are there?",
            acceptedAnswer: { '@type': 'Answer', text: "Thirty, running from short warmups to boards that will take a while. Your progress is saved in this browser." },
          },
          {
            '@type': 'Question',
            name: "Can pieces be flipped over?",
            acceptedAnswer: { '@type': 'Answer', text: "No — rotation only. A piece and its mirror image are treated as different shapes, and the boards are designed around that." },
          },
          {
            '@type': 'Question',
            name: "Is there a time limit?",
            acceptedAnswer: { '@type': 'Answer', text: "None. There is a clock on screen but nothing depends on it. Hints are optional and marked on your record for that board if you use one." },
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
              Maize Mosaic
            </h1>
            <p className="mt-1 text-[13.5px] text-slate-300">
              One board, a handful of shapes, every square covered
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href="/games/maize-mosaic.html"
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
        src="/games/maize-mosaic.html"
        title="Maize Mosaic — one board, a handful of shapes, every square covered"
        className="block h-[calc(100vh-140px)] min-h-[620px] w-full border-0"
      />

      <section className="border-t border-[var(--line)] bg-white">
        <div className="container-page max-w-3xl py-12">
          <h2 className="font-display text-[24px] font-bold text-navy">About the game</h2>
          <p className="mt-3 text-[16px] leading-relaxed text-slate-700" dangerouslySetInnerHTML={{ __html: "One board, a tray of odd shapes, and exactly one arrangement where everything fits. Drag a piece in by any of its squares and it snaps; drag it back out if it was wrong. Press <strong>R</strong> while holding one to rotate it." }} />
          <p className="mt-4 text-[16px] leading-relaxed text-slate-700" dangerouslySetInnerHTML={{ __html: "Pieces rotate but they <strong>do not reflect</strong>, which matters more than it sounds. A shape and its mirror image are different pieces, and the boards are built knowing that — half the difficulty is noticing which way round a piece actually goes." }} />

          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <Feature icon={<Shapes size={18} />} title="Thirty boards">
              They start as warmups and end up genuinely hard. Progress is kept in this browser, so you can stop in the middle of one.
            </Feature>
            <Feature icon={<RotateCw size={18} />} title="Rotate, not reflect">
              R turns a held piece a quarter turn. There is no flip, so a shape and its mirror are two different problems.
            </Feature>
            <Feature icon={<Trophy size={18} />} title="No clock">
              The timer is there if you want it and means nothing if you do not. Hints are available and noted on the record if you take one.
            </Feature>
          </div>

          <h2 className="mt-12 font-display text-[22px] font-bold text-navy">
            How do I move a piece once it is placed?
          </h2>
          <p className="mt-3 text-[16px] leading-relaxed text-slate-700">
            Drag it again. A placed piece can be moved somewhere else on the board or pulled back to the tray, so you are never stuck with an early decision. Z undoes the last move if that is quicker.
          </p>
          <h2 className="mt-10 font-display text-[22px] font-bold text-navy">
            Why does rotation matter so much?
          </h2>
          <p className="mt-3 text-[16px] leading-relaxed text-slate-700">
            Because there is no flip. With reflections allowed most of these boards would have several solutions and the puzzle would mostly be fiddling. Without them, each piece has exactly four orientations, and working out which one a corner needs is the actual problem.
          </p>
          <h2 className="mt-10 font-display text-[22px] font-bold text-navy">
            Does it work on a phone?
          </h2>
          <p className="mt-3 text-[16px] leading-relaxed text-slate-700">
            Yes — drag works the same with a finger, and tap placement is available if dragging on a small screen is fiddly. Rotation has an on-screen button as well as the R key.
          </p>

          <p className="mt-8 text-[13px] leading-relaxed text-slate-400">
            An original Victors’ Desk puzzle collection. The boards and shapes are original. Next door:{' '}
            <Link href="/games/maize-blue-crossword" className="font-semibold text-navy-500 underline decoration-maize decoration-2 underline-offset-2">
              the Crossword Club
            </Link>,{' '}
            <Link href="/games/fourth-street-board" className="font-semibold text-navy-500 underline decoration-maize decoration-2 underline-offset-2">
              the Board Club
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
