import Link from 'next/link';
import { SignedOutOnly } from '@/components/signed-in-switch';
import ScoreSyncBadge from '@/components/games/score-sync-badge';
import { SITE, SITE_URL } from '@/lib/constants';
import { ArrowLeft, Maximize2, Info, Trophy, Users, Zap } from 'lucide-react';

/*
 * Campus Hoops — the basketball companion to Saturday Recruiting, and
 * written the same way.
 *
 * The phrase people type is "college basketball game with real teams", so it
 * is in the title, the description, the h1's subtitle, the first sentence of
 * the body and the structured data — because it is true: all 365 Division I
 * programs across all 32 conferences are the real ones. The recruits are
 * invented, and that is said in the same breath rather than buried, so
 * nobody searching for real PLAYERS is misled into a click.
 *
 * 365 is the headline number because it is unusual. Most browser basketball
 * sims carry the sixty or so schools anyone can name.
 */

const TITLE = 'Campus Hoops — College Basketball Game with Real Teams';
const DESCRIPTION =
  'Free college basketball recruiting game with real teams: all 365 Division I programs '
  + 'across all 32 conferences. Pick a school, sign a class, play the season and chase a '
  + 'national title. No download — play in your browser.';

export const metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    'college basketball game with real teams',
    'college basketball recruiting game',
    'college basketball simulator',
    'free college basketball game',
    'real college teams',
    'Division I basketball programs',
    'March Madness bracket simulator',
    'browser college basketball game',
  ],
  alternates: { canonical: '/games/campus-hoops' },
  openGraph: {
    title: 'Campus Hoops — College Basketball Game, Real Teams',
    description:
      'Recruit for any of 365 real Division I basketball programs. Sign a class, win the '
      + 'conference, cut down the nets. Free in your browser.',
    url: '/games/campus-hoops',
    type: 'website',
  },
};

export default function CampusHoopsPage() {
  const url = `${SITE_URL}/games/campus-hoops`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'VideoGame',
        name: 'Campus Hoops',
        alternateName: 'Campus Hoops — college basketball recruiting game',
        description:
          'A college basketball recruiting game played with real teams: all 365 Division I '
          + 'programs and 32 conferences. Offer scholarships to fictional recruits, sign a '
          + 'class, play the season and build a coaching career.',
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
            name: 'Does this college basketball game have real teams?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Yes — all 365 Division I programs, in their real conferences and real '
                + 'colours, from Duke and Kansas down to Chicago State and Le Moyne. The '
                + 'players you recruit are fictional and generated for your save.',
            },
          },
          {
            '@type': 'Question',
            name: 'Is it free, and do I need to download anything?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'It is free and runs in your browser. Nothing to download or install, and '
                + 'no account needed to play.',
            },
          },
          {
            '@type': 'Question',
            name: 'Can you play a March Madness style tournament?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Yes. Win your conference or earn an at-large place and you are in the '
                + 'national tournament bracket, played round by round to a title game.',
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
              Campus Hoops
            </h1>
            <p className="mt-1 text-[13.5px] text-slate-300">
              A college basketball game with real teams — all 365 Division I programs
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <ScoreSyncBadge gameSlug="campus-hoops" />
            <a
              href="/games/campus-hoops.html"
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
        src="/games/campus-hoops.html"
        title="Campus Hoops — college basketball recruiting game"
        className="block h-[calc(100vh-140px)] min-h-[620px] w-full border-0"
      />

      <section className="border-t border-[var(--line)] bg-white">
        <div className="container-page max-w-3xl py-12">
          <h2 className="font-display text-[24px] font-bold text-navy">About the game</h2>
          <p className="mt-3 text-[16px] leading-relaxed text-slate-700">
            Campus Hoops is a free college basketball recruiting game played with{' '}
            <strong>real teams</strong> — and not just the famous ones. All{' '}
            <strong>365 Division I programs</strong> are in it, across all 32 conferences, in
            their real colours. Take Duke or Kansas if you like, or take Le Moyne and see how far
            you can drag them.
          </p>
          <p className="mt-4 text-[16px] leading-relaxed text-slate-700">
            It is the basketball companion to{' '}
            <Link href="/games/saturday-recruiting" className="font-semibold text-navy-500 underline decoration-maize decoration-2 underline-offset-2">
              Saturday Recruiting
            </Link>
            , and it works the same way: recruiting is a round of scholarship offers rather than a
            weekly grind, the season resolves quickly, and winning your league puts you in the
            national tournament. A season takes about ten minutes.
          </p>

          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <Feature icon={<Users size={18} />} title="365 real programs">
              Every Division I school in all 32 conferences — the Big Ten and the SEC, but also
              the Patriot League, the MEAC and the Summit.
            </Feature>
            <Feature icon={<Zap size={18} />} title="Offers, not grinding">
              Spend your offers, watch the commitments land, and coach the class you actually
              signed.
            </Feature>
            <Feature icon={<Trophy size={18} />} title="Cut down the nets">
              Conference tournaments, a national bracket, a coaching record and a Hall of Fame
              that remembers.
            </Feature>
          </div>

          <h2 className="mt-12 font-display text-[22px] font-bold text-navy">
            Does it use real college teams?
          </h2>
          <p className="mt-3 text-[16px] leading-relaxed text-slate-700">
            The schools, conferences and colours are real, all 365 of them. The players are not —
            every recruit is generated when you start, with an invented name, a position and a
            rating. That is deliberate: a recruiting game needs a class nobody has seen before,
            and real high-school prospects are real teenagers.
          </p>

          <h2 className="mt-10 font-display text-[22px] font-bold text-navy">
            Is it free? Do I need to download it?
          </h2>
          <p className="mt-3 text-[16px] leading-relaxed text-slate-700">
            Free, and it runs in this page. Nothing to download, nothing to install, and no
            account needed to play.
          </p>

          <div className="card mt-8 flex gap-4 border-maize/40 bg-maize-50/60 p-5">
            <Info size={20} className="mt-0.5 shrink-0 text-navy" />
            <div>
              <h3 className="font-display text-[16px] font-bold text-navy">Saving your career</h3>
              <p className="mt-1.5 text-[14.5px] leading-relaxed text-navy-700">
                Your career is written to this device the moment anything changes, so it survives
                a refresh whatever the network is doing. Sign in and it also syncs to your
                account, so you can start a season on a laptop and finish it on a phone — the
                header tells you which of the two you are getting. There is an export and import
                too, if you would rather keep a file.
              </p>
              <SignedOutOnly>
                <Link
                  href="/login?next=/games/campus-hoops"
                  rel="nofollow"
                  className="btn-primary btn-sm mt-4"
                >
                  Sign in with Google
                </Link>
              </SignedOutOnly>
            </div>
          </div>

          <p className="mt-8 text-[13px] leading-relaxed text-slate-400">
            School names, conferences and colours are real. Recruits, coaches and results are
            fictional and generated for each career. Not affiliated with, endorsed by or sponsored
            by the NCAA, any conference or any school.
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
