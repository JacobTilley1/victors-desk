import Link from 'next/link';
import { SITE, SITE_URL } from '@/lib/constants';
import { ArrowLeft, Maximize2, Music, Flag, Target } from 'lucide-react';

/*
 * Maize Dash.
 *
 * The one arcade game here that is not on the global leaderboard, and that is
 * deliberate rather than an oversight: it keeps best progress per level
 * rather than a score, so it has nothing to contribute to a board that ranks
 * a single run. A "levels cleared" board would work but would be cumulative —
 * rewarding persistence where every other board rewards one good attempt —
 * and mixing those two meanings would make the whole board mean less.
 *
 * Search terms are the genre ones: rhythm game, one-button platformer, music
 * platformer. None of them borrow from anybody.
 */

const TITLE = 'Maize Dash — Free One-Button Rhythm Platformer, No Download';
const DESCRIPTION =
  'Free rhythm platformer in your browser. Ten one-button courses cut to an original '
  + 'soundtrack, three speeds each, and no checkpoints — every retry starts from the '
  + 'beginning. No download and no account.';

export const metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    'rhythm platformer',
    'one button game',
    'free rhythm game browser',
    'music platformer online',
    'jump timing game',
    'browser platformer no download',
    'michigan game',
    'retro rhythm arcade game',
  ],
  alternates: { canonical: '/games/maize-dash-10' },
  openGraph: {
    title: 'Maize Dash — Free One-Button Rhythm Platformer',
    description:
      'One button. No brakes. No checkpoints. Ten courses cut to an original soundtrack, '
      + 'three speeds each. Free in your browser.',
    url: '/games/maize-dash-10',
    type: 'website',
  },
};

export default function MaizeDashPage() {
  const url = `${SITE_URL}/games/maize-dash-10`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'VideoGame',
        name: 'Maize Dash',
        alternateName: 'Maize Dash — free one-button rhythm platformer',
        description:
          'A one-button rhythm platformer. Ten courses, each built around a different mechanic '
          + 'and timed to an original synthesised soundtrack, playable at three speeds, with '
          + 'three collectible footballs hidden in each. There are no checkpoints: every '
          + 'attempt is a run at the whole course.',
        url,
        genre: ['Arcade', 'Platform', 'Music'],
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
            name: 'Is this rhythm game free, and do I need to download it?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'It is free and runs in the page. Nothing to download or install, and no '
                + 'account needed. Your progress on each course is saved in this browser.',
            },
          },
          {
            '@type': 'Question',
            name: 'How do you play?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'One button. Tap, click or press Space to jump, and hold to keep jumping. '
                + 'Gold pads launch you automatically, gold orbs activate when you jump in the '
                + 'air, and blue and gold portals reverse gravity. You never stop running.',
            },
          },
          {
            '@type': 'Question',
            name: 'How many levels are there?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Ten courses, each at three speeds — Normal, Medium and Extreme — which is '
                + 'thirty clears in total. Each course also hides three footballs, ninety in '
                + 'all, and they are not on the easy route.',
            },
          },
          {
            '@type': 'Question',
            name: 'Are there checkpoints?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'No. Every attempt is a run at the whole course from the start, and a '
                + 'mistake twenty seconds in costs you those twenty seconds. That is the '
                + 'bargain the genre runs on.',
            },
          },
          {
            '@type': 'Question',
            name: 'Can you change how your block looks?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Yes. There is a block customiser with animated colours and live previews, '
                + 'and everything in it is unlocked from the start. The skins are purely '
                + 'cosmetic — identical hitboxes and physics — so nothing in there makes a '
                + 'course easier.',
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
              Maize Dash
            </h1>
            <p className="mt-1 text-[13.5px] text-slate-300">
              A free one-button rhythm platformer — ten courses, no brakes, no checkpoints
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href="/games/maize-dash-10.html"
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
        src="/games/maize-dash-10.html"
        title="Maize Dash — free one-button rhythm platformer"
        className="block h-[calc(100vh-140px)] min-h-[620px] w-full border-0"
      />

      <section className="border-t border-[var(--line)] bg-white">
        <div className="container-page max-w-3xl py-12">
          <h2 className="font-display text-[24px] font-bold text-navy">About the game</h2>
          <p className="mt-3 text-[16px] leading-relaxed text-slate-700">
            Maize Dash is a <strong>free one-button rhythm platformer</strong> that runs in this
            page. You are always running; the only thing you decide is when to jump. Each of the
            ten courses is cut to its own track, so the obstacles land on the beat and the right
            moment to press is one you end up hearing before you see it.
          </p>
          <p className="mt-4 text-[16px] leading-relaxed text-slate-700">
            Every course has a mechanic of its own. Huron Leap is gaps and launch pads. White Out
            flips you onto the ceiling. Rose Bowl Rush is airborne orbs, Under the Lights is
            low-ceiling tunnels, and Championship Drive puts all of it in one run at 164 BPM.
          </p>

          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <Feature icon={<Music size={18} />} title="Ten courses, ten tracks">
              The Big House to Championship Drive, 128 BPM up to 164, every obstacle placed on
              the beat of an original synthesised soundtrack.
            </Feature>
            <Feature icon={<Flag size={18} />} title="Three speeds each">
              Normal, Medium and Extreme — thirty clears if you want the set. Extreme runs the
              same chart at roughly 1.75× Normal and it is a different game.
            </Feature>
            <Feature icon={<Target size={18} />} title="Ninety footballs">
              Three hidden in every course at every speed, and none of them are on the safe
              line.
            </Feature>
          </div>

          <h2 className="mt-12 font-display text-[22px] font-bold text-navy">
            How do you play?
          </h2>
          <p className="mt-3 text-[16px] leading-relaxed text-slate-700">
            Tap, click or press Space to jump, and hold to keep jumping. Gold pads launch you
            without being asked, gold orbs only fire if you press while airborne, and the portals
            turn gravity upside down.
          </p>

          <h2 className="mt-10 font-display text-[22px] font-bold text-navy">
            There are no checkpoints
          </h2>
          <p className="mt-3 text-[16px] leading-relaxed text-slate-700">
            Every attempt runs the whole course from the start. A mistake twenty seconds in costs
            you those twenty seconds, which is exactly the bargain this genre is built on: the
            run you eventually finish is one you played perfectly all the way through, and it
            would not be worth much otherwise.
          </p>

          <h2 className="mt-10 font-display text-[22px] font-bold text-navy">
            Choose your block
          </h2>
          <p className="mt-3 text-[16px] leading-relaxed text-slate-700">
            There is a customiser with animated colours and live previews, and everything in it
            is unlocked from the start — nothing is locked behind a course you have not cleared.
            The skins are purely cosmetic, with identical hitboxes and physics, so none of them
            makes a jump easier or harder than any other.
          </p>

          <h2 className="mt-10 font-display text-[22px] font-bold text-navy">
            Is it free? Do I need to download anything?
          </h2>
          <p className="mt-3 text-[16px] leading-relaxed text-slate-700">
            Free, and it plays right here — nothing to download or install, and no account
            needed. Your best progress on each course, and the footballs you have found, are
            saved in this browser.
          </p>

          <h2 className="mt-10 font-display text-[22px] font-bold text-navy">
            Why isn&rsquo;t this one on the leaderboard?
          </h2>
          <p className="mt-3 text-[16px] leading-relaxed text-slate-700">
            Because it does not keep a score. Every other cabinet in the arcade produces a number
            from a single run, which is what the{' '}
            <Link href="/games/leaderboard" className="font-semibold text-navy-500 underline decoration-maize decoration-2 underline-offset-2">
              global board
            </Link>{' '}
            ranks. Maize Dash keeps how far you got on each course instead. A &ldquo;levels
            cleared&rdquo; table would work, but it would reward persistence where every other
            board rewards one good attempt, and a leaderboard that means two different things
            means less than one that means one. Your records live in the game itself.
          </p>

          <p className="mt-8 text-[13px] leading-relaxed text-slate-400">
            An original Victors&rsquo; Desk arcade game — every course, sprite and note made
            here. Not affiliated with or endorsed by any school.{' '}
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
