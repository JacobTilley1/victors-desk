import Link from 'next/link';
import { SITE, SITE_URL } from '@/lib/constants';
import { ArrowLeft, Maximize2, Dices, Grid3x3, Wifi } from 'lucide-react';

/*
 * Fourth Street Dice.
 *
 * Written from the game as it actually plays, not from its title. The page
 * around the iframe is the only part a search engine can read, so the copy
 * answers the questions people type rather than describing the screenshot.
 */

const TITLE = "Fourth Street Dice — Free Dice Game Online, Play With Friends";
const DESCRIPTION =
  "Free five-dice scorecard game in your browser. Roll, hold what helps, roll twice more, then choose which box to spend it on. Solo, pass the device round, or open a private table for up to six. No download.";

export const metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
      "free dice game online",
      "dice game with friends online",
      "five dice scorecard game",
      "browser dice game no download",
      "online dice game multiplayer",
      "free dice game no account",
      "pass and play dice game",
      "dice scorecard game browser"
  ],
  alternates: { canonical: '/games/fourth-street-dice' },
  openGraph: {
    title: "Fourth Street Dice — Free Dice Game Online, Play With Friends",
    description: "Roll five, hold three, roll again. Then decide which box on the sheet you are willing to wreck — free, in the browser.",
    url: '/games/fourth-street-dice',
    type: 'website',
  },
};

export default function FourthStreetDicePage() {
  const url = `${SITE_URL}/games/fourth-street-dice`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'VideoGame',
        name: "Fourth Street Dice",
        description: "The five-dice scorecard game. Each turn is up to three rolls, holding whichever dice you want between them, and then one decision: which of the thirteen boxes on your sheet to spend the result on. Every box can only be used once.",
        url,
        genre: ["Dice","Strategy"],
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
            name: "Is this dice game free?",
            acceptedAnswer: { '@type': 'Answer', text: "Free, in the browser, with nothing to download and no account — including the private tables." },
          },
          {
            '@type': 'Question',
            name: "Can I play with friends?",
            acceptedAnswer: { '@type': 'Answer', text: "Three ways. Solo against the computer, pass-and-play with one device going round the room, or a private table with a six-letter room code so everyone plays from their own phone." },
          },
          {
            '@type': 'Question',
            name: "How many rolls do I get?",
            acceptedAnswer: { '@type': 'Answer', text: "Three a turn. You hold whichever dice you want between rolls, and you can change your mind — a die you held on the first roll can go back in the cup for the third." },
          },
          {
            '@type': 'Question',
            name: "When should I take a zero?",
            acceptedAnswer: { '@type': 'Answer', text: "When the alternative is worse. Spending a box you were never going to fill well is how you protect the ones you still can — and taking the zero early, while you still have choices, costs less than being forced into it on the last turn." },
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
              Fourth Street Dice
            </h1>
            <p className="mt-1 text-[13.5px] text-slate-300">
              Five dice, three rolls, thirteen boxes to fill
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href="/games/fourth-street-dice.html"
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
        src="/games/fourth-street-dice.html"
        title="Fourth Street Dice — five dice, three rolls, thirteen boxes to fill"
        className="block h-[calc(100vh-140px)] min-h-[620px] w-full border-0"
      />

      <section className="border-t border-[var(--line)] bg-white">
        <div className="container-page max-w-3xl py-12">
          <h2 className="font-display text-[24px] font-bold text-navy">About the game</h2>
          <p className="mt-3 text-[16px] leading-relaxed text-slate-700" dangerouslySetInnerHTML={{ __html: "Fourth Street Dice is a <strong>free dice game</strong> that runs in this page. Roll five dice, keep the ones you like, roll the rest, twice. Then put the result in one of thirteen boxes on your sheet — and that box is gone for the rest of the game." }} />
          <p className="mt-4 text-[16px] leading-relaxed text-slate-700" dangerouslySetInnerHTML={{ __html: "That last part is the whole thing. The rolls are luck; deciding which box to <strong>sacrifice</strong> when nothing landed is the skill, and it is why two players with identical dice finish fifty points apart." }} />

          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <Feature icon={<Dices size={18} />} title="Three rolls">
              Roll, hold any dice, roll the rest. Twice more. Hold nothing and reroll all five if the first throw was a write-off.
            </Feature>
            <Feature icon={<Grid3x3 size={18} />} title="Thirteen boxes">
              Each one usable once. The upper half pays a bonus if you keep up with it; the lower half is where the big scores and the disasters live.
            </Feature>
            <Feature icon={<Wifi size={18} />} title="Together or alone">
              Play solo, pass one device around the room, or open a private table for up to six on their own screens.
            </Feature>
          </div>

          <h2 className="mt-12 font-display text-[22px] font-bold text-navy">
            How does the scoring work?
          </h2>
          <p className="mt-3 text-[16px] leading-relaxed text-slate-700">
            The upper half of the sheet is counting: all your ones, all your twos, and so on, with a bonus if you average three of each. The lower half pays for patterns — three of a kind, four, a full house, the short and long straights, and the five-of-a-kind that almost never comes. Thirteen boxes, thirteen turns, every box used exactly once.
          </p>
          <h2 className="mt-10 font-display text-[22px] font-bold text-navy">
            Can I play on different devices?
          </h2>
          <p className="mt-3 text-[16px] leading-relaxed text-slate-700">
            Yes. Open a private table and share the six-letter code. Up to six people can sit down, each on their own screen, and any empty chairs become computer players when the host starts. The dice are rolled on the server, so nobody is rolling their own.
          </p>
          <h2 className="mt-10 font-display text-[22px] font-bold text-navy">
            What does the difficulty setting change?
          </h2>
          <p className="mt-3 text-[16px] leading-relaxed text-slate-700">
            How the computer players decide. Casual takes the obvious points in front of it; club weighs what a box is likely to be worth later against what it is worth now, and will pass up a decent score to keep a box open. It is a noticeably better opponent.
          </p>

          <p className="mt-8 text-[13px] leading-relaxed text-slate-400">
            An original Victors’ Desk dice game. The five-dice scorecard format is a traditional game; this is an independent implementation and is not affiliated with any publisher. Next door:{' '}
            <Link href="/games/fourth-street-euchre" className="font-semibold text-navy-500 underline decoration-maize decoration-2 underline-offset-2">
              Fourth Street Euchre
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
