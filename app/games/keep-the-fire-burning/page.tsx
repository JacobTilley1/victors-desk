import Link from 'next/link';
import { SITE, SITE_URL } from '@/lib/constants';
import { ArrowLeft, Maximize2, Flame, Radio, Axe } from 'lucide-react';

/*
 * Keep the Fire Burning.
 *
 * The first 3D game in the arcade — real first-person movement on a WebGL
 * canvas rather than a 2D board — so the copy leads with that, because it is
 * both the honest description and the thing somebody searching for a browser
 * horror game is least expecting to find in one.
 *
 * Written from playing it: the setting, the controls, the objective chain and
 * the two ways it ends all come from the game's own text. The surrounding
 * page is the only part a crawler can read, since the game itself is a canvas.
 *
 * It names no cabinet and borrows no franchise. The woodcutting-and-radio
 * night in the woods is a shape several games share; this one is its own.
 */

const TITLE = 'Keep the Fire Burning — Free First-Person Horror Game, No Download';
const DESCRIPTION =
  'Free first-person 3D horror game in your browser. Blackwater Ridge, West Virginia, 1978: '
  + 'you came up to empty a cabin and the dark came early. Split wood, work the radio, and '
  + 'keep the hearth lit until morning. No download and no account.';

export const metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    'free horror game browser',
    'first person horror game online',
    '3d horror game no download',
    'survive the night game',
    'cabin in the woods game',
    'webgl horror game free',
    'atmospheric horror game browser',
    'free scary game no account',
  ],
  alternates: { canonical: '/games/keep-the-fire-burning' },
  openGraph: {
    title: 'Keep the Fire Burning — Free First-Person Horror Game',
    description:
      'West Virginia, 1978. One cabin, one hearth, and a night that is longer than the '
      + 'woodpile. Free in your browser.',
    url: '/games/keep-the-fire-burning',
    type: 'website',
  },
};

export default function KeepTheFireBurningPage() {
  const url = `${SITE_URL}/games/keep-the-fire-burning`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'VideoGame',
        name: 'Keep the Fire Burning',
        alternateName: 'Keep the Fire Burning — free first-person horror game',
        description:
          'A first-person 3D horror game set on Blackwater Ridge, West Virginia, in December '
          + '1978. The player has come to empty a family cabin and must keep its hearth alight '
          + 'through the night while splitting wood, tuning a two-way radio to reach county '
          + 'dispatch, and following a chain of clues out to an abandoned mill.',
        url,
        genre: ['Horror', 'Adventure', 'Survival'],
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
            name: 'Is this horror game free, and do I need to download it?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'It is free and runs in the page. Nothing to download, nothing to install '
                + 'and no account. It is a large game, so give it a moment to load the first '
                + 'time — after that it is in your browser cache.',
            },
          },
          {
            '@type': 'Question',
            name: 'What are the controls?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'WASD to move, mouse to look, Shift to run, E to use something or hold it '
                + 'to chop, F for the lantern, J for the journal and P to pause. On a phone or '
                + 'tablet a thumbstick and buttons appear instead.',
            },
          },
          {
            '@type': 'Question',
            name: 'What happens if the fire goes out?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'The cabin warns you on the way down — the flames sink, the light fades, '
                + 'only embers remain. When the last ember dies, something in the chimney '
                + 'starts to breathe and the night ends. You restart from the hearth.',
            },
          },
          {
            '@type': 'Question',
            name: 'Does it save my progress?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'No. It is one unbroken night, meant to be played through in a sitting, '
                + 'and a failed run sends you back to the hearth rather than to a save file.',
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
              Keep the Fire Burning
            </h1>
            <p className="mt-1 text-[13.5px] text-slate-300">
              A free first-person horror game — one cabin, one hearth, one night
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href="/games/keep-the-fire-burning.html"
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
        src="/games/keep-the-fire-burning.html"
        title="Keep the Fire Burning — free first-person horror game"
        className="block h-[calc(100vh-140px)] min-h-[620px] w-full border-0"
      />

      <section className="border-t border-[var(--line)] bg-white">
        <div className="container-page max-w-3xl py-12">
          <h2 className="font-display text-[24px] font-bold text-navy">About the game</h2>
          <p className="mt-3 text-[16px] leading-relaxed text-slate-700">
            Keep the Fire Burning is a <strong>free first-person horror game</strong> that runs
            in this page — real 3D, mouse look and all, with nothing to install. Blackwater
            Ridge, West Virginia, December 1978. You drove up to empty the family cabin and
            expected to be back down the mountain before dark.
          </p>
          <p className="mt-4 text-[16px] leading-relaxed text-slate-700">
            The hearth is the clock. Everything else you need to do — splitting logs, tuning the
            radio for county dispatch, walking out to the mill and back — is time the fire spends
            burning down <strong>while you are not watching it</strong>. The game never stops you
            leaving. It just lets the room get darker behind you.
          </p>

          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <Feature icon={<Flame size={18} />} title="The fire is the timer">
              Two logs beside the hearth to start. The cabin tells you how it is doing — the
              flames sink, the light fades, only embers remain — and then it stops telling you.
            </Feature>
            <Feature icon={<Axe size={18} />} title="Wood and lantern">
              Hold E at the block to split a log. The lantern buys you sight outside and nothing
              at all back at the hearth, which is the trade the whole night is made of.
            </Feature>
            <Feature icon={<Radio size={18} />} title="The radio">
              Tune by hand between the North Lookout and county dispatch. Getting a voice is not
              the same as getting help, and you are away from the fire the whole time.
            </Feature>
          </div>

          <h2 className="mt-12 font-display text-[22px] font-bold text-navy">
            What are the controls?
          </h2>
          <p className="mt-3 text-[16px] leading-relaxed text-slate-700">
            WASD to move and the mouse to look. Shift runs. <strong>E</strong> uses whatever you
            are standing in front of, and holding it is how you chop. <strong>F</strong> is the
            lantern, <strong>J</strong> opens the journal, <strong>P</strong> pauses. On a phone
            or tablet you get a thumbstick and buttons instead, so it plays on a handset — though
            a bigger screen in a dark room is the way it was meant to be seen.
          </p>

          <h2 className="mt-10 font-display text-[22px] font-bold text-navy">
            What happens if the fire goes out?
          </h2>
          <p className="mt-3 text-[16px] leading-relaxed text-slate-700">
            You get told, three times, in language that gets shorter each time. Then the last
            ember dies and something in the chimney begins to breathe. There is a second way to
            lose that has nothing to do with the cold, and the game is careful to let you work
            out for yourself which mistake you just made. Either way you restart from the hearth.
          </p>

          <h2 className="mt-10 font-display text-[22px] font-bold text-navy">
            Does it save?
          </h2>
          <p className="mt-3 text-[16px] leading-relaxed text-slate-700">
            No, and that is deliberate. It is one night, played start to finish in a sitting. The
            journal keeps your clues and a &ldquo;story so far&rdquo; page while you are in it,
            so you can put the pieces together without a notepad, but a failed run puts you back
            at the fire rather than at a menu of save slots.
          </p>

          <h2 className="mt-10 font-display text-[22px] font-bold text-navy">
            Is it really 3D in a browser?
          </h2>
          <p className="mt-3 text-[16px] leading-relaxed text-slate-700">
            It is — WebGL, running on your graphics card the same way a desktop game would. It is
            the largest game in this arcade by some distance and the only one in first person, so
            the first load takes a moment while it pulls the world down. After that your browser
            has it cached and it starts straight away.
          </p>

          <p className="mt-8 text-[13px] leading-relaxed text-slate-400">
            An original Victors&rsquo; Desk game. Blackwater Ridge, the cabin and everyone on the
            radio are invented, and nothing here is affiliated with or endorsed by any school.
            Next door:{' '}
            <Link href="/games/andys-nightmares" className="font-semibold text-navy-500 underline decoration-maize decoration-2 underline-offset-2">
              Andy&rsquo;s Nightmares
            </Link>
            ,{' '}
            <Link href="/games/friday-night-legacy" className="font-semibold text-navy-500 underline decoration-maize decoration-2 underline-offset-2">
              Friday Night Legacy
            </Link>
            , and{' '}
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
