import Link from 'next/link';
import { SignedOutOnly } from '@/components/signed-in-switch';
import ScoreSyncBadge from '@/components/games/score-sync-badge';
import { SITE, SITE_URL } from '@/lib/constants';
import { ArrowLeft, Maximize2, Info, Trophy, Users, Zap } from 'lucide-react';

/*
 * Saturday Recruiting.
 *
 * Written to be found. The phrase people type is "college football game with
 * real teams" — or just "real college teams" — and it appears here in the
 * title, the description, the h1's subtitle, the first sentence of the body
 * and the structured data, because it is simply true: all 138 programs and
 * eleven conferences are the real ones. The recruits are invented, and that
 * is said plainly in the same breath rather than buried, since someone
 * searching for real PLAYERS should not be misled into a click.
 *
 * No keyword stuffing beyond that. Repeating a phrase past the point where it
 * reads like English is the thing Google discounts, and a page that reads
 * badly loses the reader anyway.
 */

const TITLE = 'Saturday Recruiting — College Football Recruiting Game with Real Teams';
const DESCRIPTION =
  'Free college football recruiting game with real teams: all 138 FBS programs on the 2026 conference alignment. '
  + 'Pick a school, make offers, sign a recruiting class and play the season. '
  + 'No download — play in your browser.';

export const metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    'college football game with real teams',
    'college football recruiting game',
    'college football recruiting simulator',
    'free college football game',
    'real college teams',
    'FBS programs',
    'recruiting class simulator',
    'browser college football game',
  ],
  alternates: { canonical: '/games/saturday-recruiting' },
  openGraph: {
    title: 'Saturday Recruiting — College Football Recruiting Game, Real Teams',
    description:
      'Recruit for any of 138 real college football programs. Make offers, sign a class, '
      + 'win a national title. Free in your browser.',
    url: '/games/saturday-recruiting',
    type: 'website',
  },
};

export default function SaturdayRecruitingPage() {
  const url = `${SITE_URL}/games/saturday-recruiting`;

  /*
   * Two schemas. VideoGame is what a game result is built from, and FAQPage
   * answers the questions the search phrases actually are — "does it have
   * real teams", "is it free", "do I need to download it" — which is also
   * the honest way to get those words onto the page.
   */
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'VideoGame',
        name: 'Saturday Recruiting',
        alternateName: 'Saturday Recruiting — college football recruiting game',
        description:
          'A college football recruiting game played with real teams: all 138 FBS programs and '
          + '11 conferences. Make scholarship offers to fictional recruits, sign a class, play '
          + 'the season and build a coaching career.',
        url,
        genre: ['Sports', 'Simulation', 'Management', 'Strategy'],
        gamePlatform: 'Web browser',
        applicationCategory: 'Game',
        operatingSystem: 'Any (web browser)',
        playMode: 'SinglePlayer',
        inLanguage: 'en',
        publisher: { '@type': 'Organization', name: SITE.name, url: SITE_URL },
        author: { '@type': 'Organization', name: SITE.name, url: SITE_URL },
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD', availability: 'https://schema.org/InStock' },
      },
      {
        '@type': 'FAQPage',
        mainEntity: [
          {
            '@type': 'Question',
            name: 'Does this college football game use real teams?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Yes. All 138 FBS programs are real, in their real conferences and real '
                + 'colours, with the real rivalries — Michigan and Ohio State, Alabama and Auburn, '
                + 'Army and Navy. The recruits you sign are fictional and generated for your save.',
            },
          },
          {
            '@type': 'Question',
            name: 'Is it free, and do I need to download anything?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'It is free and runs in your browser. Nothing to download, install or sign up for.',
            },
          },
          {
            '@type': 'Question',
            name: 'How long does a season take?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'About ten minutes. Recruiting is a round of offers rather than a weekly grind, '
                + 'and the season resolves a week at a time, so a full career of several seasons '
                + 'fits into an afternoon.',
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
              Saturday Recruiting
            </h1>
            <p className="mt-1 text-[13.5px] text-slate-300">
              A college football recruiting game with real teams — all 138 FBS programs
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <ScoreSyncBadge gameSlug="saturday-recruiting" />
            <a
              href="/games/saturday-recruiting.html"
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
        src="/games/saturday-recruiting.html"
        title="Saturday Recruiting — college football recruiting game"
        className="block h-[calc(100vh-140px)] min-h-[620px] w-full border-0"
      />

      <section className="border-t border-[var(--line)] bg-white">
        <div className="container-page max-w-3xl py-12">
          <h2 className="font-display text-[24px] font-bold text-navy">About the game</h2>
          <p className="mt-3 text-[16px] leading-relaxed text-slate-700">
            Saturday Recruiting is a free college football recruiting game played with{' '}
            <strong>real teams</strong>: all 138 FBS programs, in their real conferences, in their
            real colours on the 2026 conference alignment, with the rivalries that actually
            matter. Pick Michigan, pick Ohio State, pick Kent State — the job is as hard as the
            badge makes it.
          </p>
          <p className="mt-4 text-[16px] leading-relaxed text-slate-700">
            It is the quick version of{' '}
            <Link href="/games/gridiron-dynasty" className="font-semibold text-navy-500 underline decoration-maize decoration-2 underline-offset-2">
              Gridiron Dynasty
            </Link>
            . There is no depth chart to manage and no transfer portal to work. Recruiting is a
            round of scholarship offers with a real chance of a miss on each one, the season
            resolves week by week, and a conference title puts you in the playoff. A season takes
            about ten minutes; a career of several seasons fits into an afternoon.
          </p>

          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <Feature icon={<Users size={18} />} title="138 real programs">
              Every FBS school on the 2026 alignment, from the Big Ten and SEC down to the MAC
              and Sun Belt, each with its own expectations.
            </Feature>
            <Feature icon={<Zap size={18} />} title="Offers, not grinding">
              Spend your offers, watch the commitments land, and live with the class you signed.
            </Feature>
            <Feature icon={<Trophy size={18} />} title="A career that keeps score">
              Conference titles, playoff runs, national championships and a coaching record that
              follows you.
            </Feature>
          </div>

          <h2 className="mt-12 font-display text-[22px] font-bold text-navy">
            Does it use real college teams?
          </h2>
          <p className="mt-3 text-[16px] leading-relaxed text-slate-700">
            The programs, conferences, colours and rivalries are real. The players are not — every
            recruit is generated when you start, with an invented name, a position and a star
            rating. That is deliberate: a recruiting game needs a class nobody has seen before,
            and real high-school prospects are real teenagers.
          </p>

          <h2 className="mt-10 font-display text-[22px] font-bold text-navy">
            Is it free? Do I need to download it?
          </h2>
          <p className="mt-3 text-[16px] leading-relaxed text-slate-700">
            Free, and it runs in this page. There is nothing to download, nothing to install and no
            account needed to play.
          </p>

          <div className="card mt-8 flex gap-4 border-maize/40 bg-maize-50/60 p-5">
            <Info size={20} className="mt-0.5 shrink-0 text-navy" />
            <div>
              <h3 className="font-display text-[16px] font-bold text-navy">Saving your career</h3>
              <p className="mt-1.5 text-[14.5px] leading-relaxed text-navy-700">
                Your career is written to this device the moment anything changes, so it
                survives a refresh or a closed tab whatever the network is doing. Sign in and it
                also syncs to your account, so you can start a season on a laptop and finish it on
                a phone — the header tells you which of the two you are getting. There is also{' '}
                <strong>Export save</strong> and <strong>Import save</strong> at the top of the
                game if you would rather keep a file.
              </p>
              <SignedOutOnly>
                <Link
                  href="/login?next=/games/saturday-recruiting"
                  rel="nofollow"
                  className="btn-primary btn-sm mt-4"
                >
                  Sign in with Google
                </Link>
              </SignedOutOnly>
            </div>
          </div>

          <p className="mt-8 text-[13px] leading-relaxed text-slate-400">
            Program names, conferences and colours are real. Recruits, coaches, bowl names and
            results are fictional and generated for each career. Not affiliated with, endorsed by
            or sponsored by the NCAA, any conference or any school.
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
