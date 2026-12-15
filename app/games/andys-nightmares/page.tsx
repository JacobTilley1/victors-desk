import Link from 'next/link';
import { SITE, SITE_URL } from '@/lib/constants';
import { ArrowLeft, Maximize2, DoorClosed, Moon, BookOpen } from 'lucide-react';

/*
 * Andy's Nightmares.
 *
 * Described by genre — horror survival, five nights — without naming the
 * cabinet that made "survive until morning in one room" a format. Same
 * policy as Maize Maze and Crossing Blue: the name here is original, the
 * premise is a genre now, and the searchable phrases are the generic ones.
 *
 * Off the global leaderboard: it tracks which of the five nights you have
 * survived, not a score from a run.
 */

const TITLE = "Andy's Nightmares — Free Horror Survival Game, No Download";
const DESCRIPTION =
  'Free horror survival game in your browser. October 1987: stay awake until six while four '
  + 'things take turns at the door, the window, the closet and under the bed. Each one wants '
  + 'something different. Five nights, no download, no account.';

export const metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    'free horror game',
    'horror survival game browser',
    'scary game online free',
    'survive the night game',
    'horror game no download',
    'point and click horror game',
    'sleep paralysis game',
    'retro horror game online',
  ],
  alternates: { canonical: '/games/andys-nightmares' },
  openGraph: {
    title: "Andy's Nightmares — Free Horror Survival Game",
    description:
      'October 1987. Stay awake until six. Four things, four rules, five nights. Free in your '
      + 'browser.',
    url: '/games/andys-nightmares',
    type: 'website',
  },
};

export default function Page() {
  const url = `${SITE_URL}/games/andys-nightmares`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'VideoGame',
        name: "Andy's Nightmares",
        description:
          'A horror survival game played in the browser. Set in October 1987, the player '
          + 'watches four places in a child’s bedroom — the door, the window, the '
          + 'closet and under the bed — and must respond correctly to whichever threat '
          + 'arrives, each of which has its own rule, surviving until six across five nights.',
        url,
        genre: ['Horror', 'Survival', 'Arcade'],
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
                + 'account needed. The nights you have survived are saved in this browser.',
            },
          },
          {
            '@type': 'Question',
            name: 'How do you play?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Listen. Four places can go wrong — the door, the window, the closet '
                + 'and under the bed — and you click to look at one, then click again to '
                + 'come back. Clicking the window sets off the flash. Survive until six.',
            },
          },
          {
            '@type': 'Question',
            name: 'What are the four things?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Other Mum, the Orchard Man, Mr. Sunday and Milk Teeth. Each has its own '
                + 'rule and the rules contradict each other: one wants you to hold still, '
                + 'another wants you to keep watching, a third wants a knock in time. Knowing '
                + 'which one has arrived is most of the game.',
            },
          },
          {
            '@type': 'Question',
            name: 'How many nights are there?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Five, and they unlock in order. Each one adds to Andy’s diary, which '
                + 'is where the story actually lives.',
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
              Andy&rsquo;s Nightmares
            </h1>
            <p className="mt-1 text-[13.5px] text-slate-300">
              A free horror survival game — October 1987, and you stay awake until six
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href="/games/andys-nightmares.html"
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
        src="/games/andys-nightmares.html"
        title="Andy's Nightmares — free horror survival game"
        className="block h-[calc(100vh-140px)] min-h-[620px] w-full border-0"
      />

      <section className="border-t border-[var(--line)] bg-white">
        <div className="container-page max-w-3xl py-12">
          <h2 className="font-display text-[24px] font-bold text-navy">About the game</h2>
          <p className="mt-3 text-[16px] leading-relaxed text-slate-700">
            October 1987. Andy has sleep paralysis, and his mum has told him the room will be
            empty as soon as he can move again. Tonight he wiggled his toes, and then he sat up,
            and the room was not empty. <strong>Stay awake until six.</strong>
          </p>
          <p className="mt-4 text-[16px] leading-relaxed text-slate-700">
            Four places can go wrong — the door, the window, the closet, under the bed — and you
            can only look at one at a time. The rest of it is listening. Headphones help more
            here than in anything else in the arcade, because the game tells you what has arrived
            before it shows you.
          </p>

          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <Feature icon={<DoorClosed size={18} />} title="Four things, four rules">
              Other Mum wants you to hold still and pretend to sleep. The Orchard Man unravels
              only if you keep looking at him. Mr. Sunday wants three knocks in time with the
              pulse. Milk Teeth gives you fifteen seconds.
            </Feature>
            <Feature icon={<Moon size={18} />} title="Five nights">
              They unlock in order and they do not play the same. The later ones send more than
              one thing at once, which is where the rules start contradicting each other.
            </Feature>
            <Feature icon={<BookOpen size={18} />} title="Andy&rsquo;s diary">
              A page after every night. It is where the story is, and it is considerably worse
              than the monsters.
            </Feature>
          </div>

          <h2 className="mt-12 font-display text-[22px] font-bold text-navy">
            The rules contradict each other
          </h2>
          <p className="mt-3 text-[16px] leading-relaxed text-slate-700">
            That is the whole design, and it is why this is more than a reflex test. One visitor
            punishes you for looking, another punishes you for looking away. Panicking and doing
            the safe thing is not available, because there is no thing that is safe against all
            four. You have to work out who is in the room first, and you usually have to do it by
            ear.
          </p>

          <h2 className="mt-10 font-display text-[22px] font-bold text-navy">
            Is it free? Do I need to download anything?
          </h2>
          <p className="mt-3 text-[16px] leading-relaxed text-slate-700">
            Free, and it plays right here — nothing to download or install, and no account
            needed. Which nights you have survived is saved in this browser. It is a big game, so
            give it a moment to load the first time, and turn your phone sideways if you are on
            one.
          </p>

          <h2 className="mt-10 font-display text-[22px] font-bold text-navy">
            Why isn&rsquo;t this one on the leaderboard?
          </h2>
          <p className="mt-3 text-[16px] leading-relaxed text-slate-700">
            Because it does not keep a score — you either see six o&rsquo;clock or you do not.
            The{' '}
            <Link href="/games/leaderboard" className="font-semibold text-navy-500 underline decoration-maize decoration-2 underline-offset-2">
              global board
            </Link>{' '}
            ranks a best run, and five nights either survived or not is a different kind of
            record. The same call was made for{' '}
            <Link href="/games/wolverine-quest-2" className="font-semibold text-navy-500 underline decoration-maize decoration-2 underline-offset-2">
              Wolverine Quest 2
            </Link>{' '}
            and{' '}
            <Link href="/games/maize-dash-10" className="font-semibold text-navy-500 underline decoration-maize decoration-2 underline-offset-2">
              Maize Dash
            </Link>
            .
          </p>

          <p className="mt-8 text-[13px] leading-relaxed text-slate-400">
            An original Victors&rsquo; Desk arcade game — every room, sound and diary page made
            here.{' '}
            <Link href="/games" className="font-semibold text-navy-500 underline decoration-maize decoration-2 underline-offset-2">
              The rest of the arcade
            </Link>{' '}
            is football, basketball, hockey and baseball, and considerably less frightening.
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
