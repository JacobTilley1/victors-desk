import Link from 'next/link';
import { SITE, SITE_URL } from '@/lib/constants';
import { ArrowLeft, Maximize2, Users, Spade, Wifi } from 'lucide-react';

/*
 * Fourth Street Euchre.
 *
 * Written from the game as it actually plays, not from its title. The page
 * around the iframe is the only part a search engine can read, so the copy
 * answers the questions people type rather than describing the screenshot.
 */

const TITLE = "Fourth Street Euchre — Play Euchre Online Free, With Friends";
const DESCRIPTION =
  "Play euchre free in your browser. Twenty-four cards, partners across the table, going alone when the hand is worth it. Play the computer or open a private table and share the room code. No download, no account.";

export const metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
      "play euchre online free",
      "euchre with friends online",
      "free euchre game no download",
      "euchre online multiplayer",
      "euchre card game browser",
      "online card games with friends",
      "michigan euchre",
      "free card game no account"
  ],
  alternates: { canonical: '/games/fourth-street-euchre' },
  openGraph: {
    title: "Fourth Street Euchre — Play Euchre Online Free, With Friends",
    description: "Order it up, go alone, take it to ten. Play the computer or deal your friends in with a room code — free, in the browser.",
    url: '/games/fourth-street-euchre',
    type: 'website',
  },
};

export default function FourthStreetEuchrePage() {
  const url = `${SITE_URL}/games/fourth-street-euchre`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'VideoGame',
        name: "Fourth Street Euchre",
        description: "The four-handed trick-taking card game played across the Midwest. A twenty-four card deck, trump called by the table, the two jacks of the trump colour as the top two cards, and partners sitting opposite each other. First team to ten points.",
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
            name: "Is this euchre free, and do I need an account?",
            acceptedAnswer: { '@type': 'Answer', text: "Free, in the browser, with nothing to download and no account needed — including for the private tables. The room code is all anyone needs to join." },
          },
          {
            '@type': 'Question',
            name: "Can I play euchre online with friends?",
            acceptedAnswer: { '@type': 'Answer', text: "Yes. Create a private table and you get a six-letter room code; share it and your friends join from their own devices. Any chairs still empty when you deal become computer players, so three of you can still play a full hand." },
          },
          {
            '@type': 'Question',
            name: "Which jack is the left bower?",
            acceptedAnswer: { '@type': 'Answer', text: "The jack of the other suit of the same colour as trump. If spades are trump, the jack of clubs becomes the second-highest trump and stops counting as a club for that hand." },
          },
          {
            '@type': 'Question',
            name: "How does scoring work?",
            acceptedAnswer: { '@type': 'Answer', text: "The team that called trump scores one for taking three or four tricks and two for all five. Going alone and taking all five is worth four. If the calling team fails to take three, the other team is euchred them and scores two. First to ten wins." },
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
              Fourth Street Euchre
            </h1>
            <p className="mt-1 text-[13.5px] text-slate-300">
              Free euchre — against the computer or with friends on a private table
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href="/games/fourth-street-euchre.html"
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
        src="/games/fourth-street-euchre.html"
        title="Fourth Street Euchre — free euchre — against the computer or with friends on a private table"
        className="block h-[calc(100vh-140px)] min-h-[620px] w-full border-0"
      />

      <section className="border-t border-[var(--line)] bg-white">
        <div className="container-page max-w-3xl py-12">
          <h2 className="font-display text-[24px] font-bold text-navy">About the game</h2>
          <p className="mt-3 text-[16px] leading-relaxed text-slate-700" dangerouslySetInnerHTML={{ __html: "Fourth Street Euchre is a <strong>free euchre game</strong> that runs in this page. Twenty-four cards — nine through ace — four players in fixed partnerships, and a trump suit that somebody at the table has to be brave enough to name." }} />
          <p className="mt-4 text-[16px] leading-relaxed text-slate-700" dangerouslySetInnerHTML={{ __html: "The part that catches new players is the jacks. The jack of the trump suit is the best card in the deck, and the <strong>other jack of the same colour</strong> is the second best — it stops being its own suit and joins trump for the hand. A hand that looks like nothing can be worth ordering up because of it." }} />

          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <Feature icon={<Users size={18} />} title="Partners across">
              Seats one and three play together, as do two and four. You cannot talk about your hand, which is most of the game.
            </Feature>
            <Feature icon={<Spade size={18} />} title="Going alone">
              Send your partner out and take the hand on your own. Four points if you make all five tricks, nothing if you do not.
            </Feature>
            <Feature icon={<Wifi size={18} />} title="Private tables">
              Create a table, read out the six-letter code, and up to three friends sit down. Empty chairs become computer players.
            </Feature>
          </div>

          <h2 className="mt-12 font-display text-[22px] font-bold text-navy">
            Can I play euchre with friends on different devices?
          </h2>
          <p className="mt-3 text-[16px] leading-relaxed text-slate-700">
            Yes, and that is what the private tables are for. One of you creates a table and gets a six-letter code; everyone else types it in. The match itself lives on the server, not in anybody’s browser, which is the only honest way to run a card game — it is what makes &ldquo;you cannot see my hand&rdquo; a fact rather than a promise.
          </p>
          <h2 className="mt-10 font-display text-[22px] font-bold text-navy">
            What if we are only three?
          </h2>
          <p className="mt-3 text-[16px] leading-relaxed text-slate-700">
            Deal anyway. Any chair still empty when the host starts is filled by a computer player, so a table of two or three plays a full four-handed game. A player who closes their tab mid-hand is covered the same way, so one person leaving does not end the night.
          </p>
          <h2 className="mt-10 font-display text-[22px] font-bold text-navy">
            How do you go alone?
          </h2>
          <p className="mt-3 text-[16px] leading-relaxed text-slate-700">
            When trump is settled you can declare you are playing the hand without your partner. They sit it out and you face both opponents on your own. All five tricks is four points, which is nearly half the game; three or four tricks is the usual one. It is the right call more often than most people play it.
          </p>

          <p className="mt-8 text-[13px] leading-relaxed text-slate-400">
            An original Victors’ Desk card room. Euchre is a traditional game in the public domain; nothing here is affiliated with any school or publisher. Next door:{' '}
            <Link href="/games/fourth-street-rummy" className="font-semibold text-navy-500 underline decoration-maize decoration-2 underline-offset-2">
              Fourth Street Rummy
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
