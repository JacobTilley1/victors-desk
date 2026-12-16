import Link from 'next/link';
import { SITE, SITE_URL } from '@/lib/constants';
import { ArrowLeft, Maximize2, Layers, Users, Wifi } from 'lucide-react';

/*
 * Fourth Street Rummy.
 *
 * Written from the game as it actually plays, not from its title. The page
 * around the iframe is the only part a search engine can read, so the copy
 * answers the questions people type rather than describing the screenshot.
 */

const TITLE = "Fourth Street Rummy — Play Rummy Online Free, With Friends";
const DESCRIPTION =
  "Play rummy free in your browser. Draw from the stock or the discard, build sets and runs, lay off on anybody’s meld and go out clean. Solo against the computer or with friends on a private table. No download.";

export const metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
      "play rummy online free",
      "rummy with friends online",
      "free rummy card game",
      "rummy online no download",
      "gin rummy style game browser",
      "online card games with friends",
      "free card game no account",
      "rummy 2 to 6 players"
  ],
  alternates: { canonical: '/games/fourth-street-rummy' },
  openGraph: {
    title: "Fourth Street Rummy — Play Rummy Online Free, With Friends",
    description: "Sets, runs, lay-offs and going out clean. Play the computer or deal your friends in with a room code — free, in the browser.",
    url: '/games/fourth-street-rummy',
    type: 'website',
  },
};

export default function FourthStreetRummyPage() {
  const url = `${SITE_URL}/games/fourth-street-rummy`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'VideoGame',
        name: "Fourth Street Rummy",
        description: "The draw-and-meld card game for two to six players. Take the stock or the top of the discard, build sets of a rank and runs of a suit, lay off on melds already on the table, and go out before the others to leave them holding their hands.",
        url,
        genre: ["Card","Strategy"],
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
            name: "Is this rummy free?",
            acceptedAnswer: { '@type': 'Answer', text: "Free, in the browser, nothing to download and no account — including for private tables with friends." },
          },
          {
            '@type': 'Question',
            name: "Can I play rummy with friends online?",
            acceptedAnswer: { '@type': 'Answer', text: "Yes. Create a private table, share the six-letter room code, and everyone joins from their own device. Two to six players, and any empty chairs become computer players." },
          },
          {
            '@type': 'Question',
            name: "What is laying off?",
            acceptedAnswer: { '@type': 'Answer', text: "Adding a card to a meld already on the table, including somebody else’s. If there is a run of hearts down and you hold the next card in it, you can put it there rather than carry it — which is often how a hand that was going nowhere goes out." },
          },
          {
            '@type': 'Question',
            name: "How is it scored?",
            acceptedAnswer: { '@type': 'Answer', text: "The player who goes out scores the value of the cards everyone else is still holding, so a hand full of face cards is expensive. Play continues until somebody reaches the target you set at the start." },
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
              Fourth Street Rummy
            </h1>
            <p className="mt-1 text-[13.5px] text-slate-300">
              Free rummy — draw, meld, lay off, go out
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href="/games/fourth-street-rummy.html"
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
        src="/games/fourth-street-rummy.html"
        title="Fourth Street Rummy — free rummy — draw, meld, lay off, go out"
        className="block h-[calc(100vh-140px)] min-h-[620px] w-full border-0"
      />

      <section className="border-t border-[var(--line)] bg-white">
        <div className="container-page max-w-3xl py-12">
          <h2 className="font-display text-[24px] font-bold text-navy">About the game</h2>
          <p className="mt-3 text-[16px] leading-relaxed text-slate-700" dangerouslySetInnerHTML={{ __html: "Fourth Street Rummy is a <strong>free rummy game</strong> that plays in this page. Draw one, decide what it is worth, discard one. Three of a rank is a set, three in sequence in a suit is a run, and once a meld is on the table anyone can extend it." }} />
          <p className="mt-4 text-[16px] leading-relaxed text-slate-700" dangerouslySetInnerHTML={{ __html: "Going out ends the hand immediately and everyone else is scored on what they are still holding — which is why the discard pile is a conversation. Taking a card from it tells the table something, and so does leaving it." }} />

          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <Feature icon={<Layers size={18} />} title="Sets and runs">
              Three or more of a rank, or three or more in sequence in one suit. Lay off on anybody’s meld once it is down.
            </Feature>
            <Feature icon={<Users size={18} />} title="Two to six">
              Set the table size and the target score — fifty for a quick one, five hundred for a long evening.
            </Feature>
            <Feature icon={<Wifi size={18} />} title="Private tables">
              A six-letter room code is the whole invitation. Empty chairs become computer players when the host deals.
            </Feature>
          </div>

          <h2 className="mt-12 font-display text-[22px] font-bold text-navy">
            Can I play rummy with friends on different devices?
          </h2>
          <p className="mt-3 text-[16px] leading-relaxed text-slate-700">
            Yes. One player creates a private table and reads out the six-letter code; everyone else types it in and sits down. The deal lives on the server rather than in anybody’s browser, so no one at the table can see a hand that is not theirs.
          </p>
          <h2 className="mt-10 font-display text-[22px] font-bold text-navy">
            Stock or discard?
          </h2>
          <p className="mt-3 text-[16px] leading-relaxed text-slate-700">
            The discard is a known card and the stock is not, so taking the discard is both the better card and the louder one. Everybody saw you take it, and good opponents will stop throwing anything near it. The stock tells them nothing, which is sometimes worth more than the card itself.
          </p>
          <h2 className="mt-10 font-display text-[22px] font-bold text-navy">
            How many players?
          </h2>
          <p className="mt-3 text-[16px] leading-relaxed text-slate-700">
            Two to six. Two plays fast and sharp because you see most of the deck. Six plays slower and luckier — more melds on the table means more places to lay off, and going out clean gets much harder.
          </p>

          <p className="mt-8 text-[13px] leading-relaxed text-slate-400">
            An original Victors’ Desk card room. Rummy is a traditional game in the public domain; nothing here is affiliated with any school or publisher. Next door:{' '}
            <Link href="/games/fourth-street-euchre" className="font-semibold text-navy-500 underline decoration-maize decoration-2 underline-offset-2">
              Fourth Street Euchre
            </Link>,{' '}
            <Link href="/games/fourth-street-dice" className="font-semibold text-navy-500 underline decoration-maize decoration-2 underline-offset-2">
              Fourth Street Dice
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
