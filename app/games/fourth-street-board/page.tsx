import Link from 'next/link';
import { SITE, SITE_URL } from '@/lib/constants';
import { ArrowLeft, Maximize2, Crown, Users, Wifi } from 'lucide-react';

/*
 * Fourth Street Board Club.
 *
 * Written from the game as it actually plays, not from its title. The page
 * around the iframe is the only part a search engine can read, so the copy
 * answers the questions people type rather than describing the screenshot.
 */

const TITLE = "Fourth Street Board Club — Play Chess & Checkers Online Free";
const DESCRIPTION =
  "Play chess and checkers free in your browser. Full rules — castling, en passant, promotion, stalemate, forced captures and multi-jumps. Against the computer, across one screen, or with a friend on a private table. No download.";

export const metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
      "play chess online with friends",
      "free chess and checkers online",
      "checkers online free",
      "chess online no download",
      "play checkers with friends online",
      "free chess game browser",
      "two player chess online",
      "board games online with friends"
  ],
  alternates: { canonical: '/games/fourth-street-board' },
  openGraph: {
    title: "Fourth Street Board Club — Play Chess & Checkers Online Free",
    description: "Full chess and full checkers, free in the browser. Play the computer, share a screen, or send a friend a room code.",
    url: '/games/fourth-street-board',
    type: 'website',
  },
};

export default function FourthStreetBoardPage() {
  const url = `${SITE_URL}/games/fourth-street-board`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'VideoGame',
        name: "Fourth Street Board Club",
        description: "Chess and checkers in one place, both with complete rules. Chess includes castling, en passant capture, promotion, check and checkmate detection, stalemate and repetition draws. Checkers enforces compulsory capture and chained multi-jumps.",
        url,
        genre: ["Strategy","Board"],
        gamePlatform: 'Web browser',
        applicationCategory: 'Game',
        operatingSystem: 'Any (web browser)',
        playMode: "MultiPlayer",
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
            name: "Is it free to play chess here?",
            acceptedAnswer: { '@type': 'Answer', text: "Free, in the browser, nothing to download and no account — including playing a friend on a private table." },
          },
          {
            '@type': 'Question',
            name: "Can I play chess online with a friend?",
            acceptedAnswer: { '@type': 'Answer', text: "Yes. Create a private table, send them the six-letter room code, and you play from separate devices. Both chairs have to be filled before the game starts, since there is no computer player standing in for chess." },
          },
          {
            '@type': 'Question',
            name: "Does the chess have castling and en passant?",
            acceptedAnswer: { '@type': 'Answer', text: "Both, with their real conditions — castling needs an unmoved king and rook, an empty path, and a king that is not in check and does not pass through check. En passant is offered only on the move immediately after the pawn’s double step." },
          },
          {
            '@type': 'Question',
            name: "Are captures forced in the checkers?",
            acceptedAnswer: { '@type': 'Answer', text: "Yes. If a capture is available you have to take it, and if that capture can continue into another jump, it must. That rule is what makes checkers a game of setting traps rather than just advancing." },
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
              Fourth Street Board Club
            </h1>
            <p className="mt-1 text-[13.5px] text-slate-300">
              Chess and checkers — the computer, one screen, or a friend anywhere
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href="/games/fourth-street-board.html"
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
        src="/games/fourth-street-board.html"
        title="Fourth Street Board Club — chess and checkers — the computer, one screen, or a friend anywhere"
        className="block h-[calc(100vh-140px)] min-h-[620px] w-full border-0"
      />

      <section className="border-t border-[var(--line)] bg-white">
        <div className="container-page max-w-3xl py-12">
          <h2 className="font-display text-[24px] font-bold text-navy">About the game</h2>
          <p className="mt-3 text-[16px] leading-relaxed text-slate-700" dangerouslySetInnerHTML={{ __html: "Two old games, implemented properly. The chess here does the things half-finished chess programs skip: <strong>castling</strong> on both sides with all its conditions, <strong>en passant</strong>, promotion, stalemate as a draw rather than a win, and draws by repetition." }} />
          <p className="mt-4 text-[16px] leading-relaxed text-slate-700" dangerouslySetInnerHTML={{ __html: "The checkers is just as literal. <strong>Captures are compulsory</strong> — if a jump is available you must take it — and a jump that can continue must continue, so a careless move can hand over three pieces in one turn." }} />

          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <Feature icon={<Crown size={18} />} title="Complete chess">
              Castling, en passant, promotion, checkmate, stalemate and repetition draws. Illegal moves are refused, including ones that leave your own king in check.
            </Feature>
            <Feature icon={<Users size={18} />} title="Real checkers">
              Compulsory capture and chained multi-jumps, kings that move both ways, and a win when your opponent has no legal move left.
            </Feature>
            <Feature icon={<Wifi size={18} />} title="Private tables">
              Send a friend a six-letter room code and play from different houses. Both chairs must be filled before the match starts.
            </Feature>
          </div>

          <h2 className="mt-12 font-display text-[22px] font-bold text-navy">
            Can I play a friend on another device?
          </h2>
          <p className="mt-3 text-[16px] leading-relaxed text-slate-700">
            Yes — create a private table and share the six-letter code. The position lives on the server and both of you are shown the same board, so there is no question of one side editing it. The board flips for whoever is playing the dark pieces.
          </p>
          <h2 className="mt-10 font-display text-[22px] font-bold text-navy">
            How strong is the computer?
          </h2>
          <p className="mt-3 text-[16px] leading-relaxed text-slate-700">
            Club strength: it looks a few moves ahead, counts material, and will not hang a piece for nothing. It is a fair game for a club player and beatable for anyone who plays carefully. It is not an engine, and it is not pretending to be one.
          </p>
          <h2 className="mt-10 font-display text-[22px] font-bold text-navy">
            Chess or checkers?
          </h2>
          <p className="mt-3 text-[16px] leading-relaxed text-slate-700">
            Pick before you create the table — the room remembers which game it is, so everyone who joins with that code gets the same board. If you want the other one, open a second table.
          </p>

          <p className="mt-8 text-[13px] leading-relaxed text-slate-400">
            An original Victors’ Desk board room. Chess and checkers are traditional games in the public domain; nothing here is affiliated with any federation or publisher. Next door:{' '}
            <Link href="/games/fourth-street-euchre" className="font-semibold text-navy-500 underline decoration-maize decoration-2 underline-offset-2">
              Fourth Street Euchre
            </Link>,{' '}
            <Link href="/games/fourth-street-rummy" className="font-semibold text-navy-500 underline decoration-maize decoration-2 underline-offset-2">
              Fourth Street Rummy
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
