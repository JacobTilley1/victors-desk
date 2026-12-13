import Link from 'next/link';
import { SITE, SITE_URL } from '@/lib/constants';
import { ArrowLeft, Maximize2, Medal, Crosshair, Users, Trophy } from 'lucide-react';

/*
 * Outlaw Showdown.
 *
 * The first draft of this page described a quick-draw duel — two gunfighters,
 * hands hovering, whoever draws faster. That was wrong, and only came out
 * when the game was actually started and its own rules screen was read:
 * outlaws emerge from windows and cover on a countdown, townsfolk with
 * raised hands must NOT be shot, and the revolver holds six and needs
 * reloading. It is a shooting gallery with a civilian-identification
 * mechanic, which is a different game and a different search term.
 *
 * Free Shoot is not on the leaderboard: it is the practice range.
 */

const TITLE = 'Outlaw Showdown — Free Western Shooting Gallery, No Download';
const DESCRIPTION =
  'Free western shooting gallery in your browser. Outlaws break from cover on a countdown, '
  + 'townsfolk must be left alone, and six shots run out fast. Six locations, four '
  + 'difficulties. No download and no account.';

export const metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    'western shooting game',
    'free shooting gallery game',
    'cowboy game online free',
    'reaction shooting game browser',
    'target shooting game no download',
    'light gun style game online',
    'daily arcade challenge',
    'free arcade reflex game',
  ],
  alternates: { canonical: '/games/outlaw-showdown' },
  openGraph: {
    title: 'Outlaw Showdown — Free Western Shooting Gallery',
    description:
      'Outlaws break from cover. Townsfolk put their hands up. You have six shots and a '
      + 'countdown. Free in your browser.',
    url: '/games/outlaw-showdown',
    type: 'website',
  },
};

export default function Page() {
  const url = `${SITE_URL}/games/outlaw-showdown`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'VideoGame',
        name: 'Outlaw Showdown',
        description:
          'A western shooting gallery played in the browser. Outlaws emerge from windows and '
          + 'cover on a countdown and must be stopped before it empties, while townsfolk with '
          + 'raised hands must be left alone. Six locations, a six-shot revolver that needs '
          + 'reloading, and four difficulties up to High Noon.',
        url,
        genre: ['Arcade', 'Shooter', 'Action'],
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
                + 'account needed to play.',
            },
          },
          {
            '@type': 'Question',
            name: 'How do you play?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Click or tap to shoot. Outlaws appear from windows and behind cover with '
                + 'a countdown above them — stop them before it empties. Townsfolk raise their '
                + 'hands and must not be shot. Your revolver holds six, so reload with R or '
                + 'space before the next one shows up.',
            },
          },
          {
            '@type': 'Question',
            name: 'What are the six locations?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Main Street, Saloon Interior, Bank Heist, Railroad Station, Desert Ambush '
                + 'and Midnight Showdown. Clear all six and a final captain is waiting.',
            },
          },
          {
            '@type': 'Question',
            name: 'What are the difficulties?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Four: Rookie, Sheriff, Deadeye and High Noon. They shorten the countdown '
                + 'above each outlaw, so the hardest leaves you reacting rather than deciding.',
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
              Outlaw Showdown
            </h1>
            <p className="mt-1 text-[13.5px] text-slate-300">
              A free western shooting gallery — six shots, and not everyone is an outlaw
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
              href="/games/outlaw-showdown.html"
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
        src="/games/outlaw-showdown.html"
        title="Outlaw Showdown — free western shooting gallery"
        className="block h-[calc(100vh-140px)] min-h-[620px] w-full border-0"
      />

      <section className="border-t border-[var(--line)] bg-white">
        <div className="container-page max-w-3xl py-12">
          <h2 className="font-display text-[24px] font-bold text-navy">About the game</h2>
          <p className="mt-3 text-[16px] leading-relaxed text-slate-700">
            Outlaw Showdown is a <strong>free western shooting gallery</strong> that runs in this
            page. Outlaws break from windows and from behind cover, each with a countdown ticking
            above them, and you have until it empties. Miss the window and they get their shot in
            first.
          </p>
          <p className="mt-4 text-[16px] leading-relaxed text-slate-700">
            The complication is that not everyone out there is an outlaw.{' '}
            <strong>Townsfolk raise their hands</strong> — shoot one of those and you have made
            exactly the mistake the game is about. Your revolver holds six, so there is a reload
            to find time for as well, and a clean streak pays up to five times.
          </p>

          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <Feature icon={<Crosshair size={18} />} title="Six locations">
              Main Street, the Saloon, a Bank Heist, the Railroad Station, a Desert Ambush and a
              Midnight Showdown — with a captain at the end who takes three hits.
            </Feature>
            <Feature icon={<Users size={18} />} title="Mind the townsfolk">
              Hands up means leave them alone. The whole difficulty curve is really about how
              little time you get to tell the difference.
            </Feature>
            <Feature icon={<Trophy size={18} />} title="On the board">
              Sign in and a finished run goes on the{' '}
              <Link href="/games/leaderboard" className="font-semibold text-navy-500 underline decoration-maize decoration-2 underline-offset-2">
                global leaderboard
              </Link>
              .
            </Feature>
          </div>

          <h2 className="mt-12 font-display text-[22px] font-bold text-navy">
            Is it free? Do I need to download anything?
          </h2>
          <p className="mt-3 text-[16px] leading-relaxed text-slate-700">
            Free, and it plays right here — nothing to download or install. Play signed out and
            your records stay in this browser; signing in is what puts a run on the global board.
          </p>

          <h2 className="mt-10 font-display text-[22px] font-bold text-navy">
            What are the modes and difficulties?
          </h2>
          <p className="mt-3 text-[16px] leading-relaxed text-slate-700">
            Classic gives you three lives across all six locations. Endless gives you one. The
            Daily Duel puts everyone on the same outlaws that day. Free Shoot is the practice
            range. Over the top of those sit four difficulties — Rookie, Sheriff, Deadeye and
            High Noon — which shorten the countdown above each outlaw until you are reacting
            rather than deciding.
          </p>

          <h2 className="mt-10 font-display text-[22px] font-bold text-navy">
            Which modes are ranked globally?
          </h2>
          <p className="mt-3 text-[16px] leading-relaxed text-slate-700">
            Classic, Endless and the Daily Duel. Free Shoot is left off, like every other
            practice mode in the arcade. Each ranked mode has one board holding your best score
            at any difficulty — the game keeps a separate personal best per difficulty if you
            want the finer comparison.
          </p>

          <p className="mt-8 text-[13px] leading-relaxed text-slate-400">
            An original Victors&rsquo; Desk arcade game — fictional towns, fictional outlaws, no
            external assets.{' '}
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
