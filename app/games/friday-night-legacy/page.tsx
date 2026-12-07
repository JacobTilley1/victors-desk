import Link from 'next/link';
import { getProfile } from '@/lib/auth';
import { SITE, SITE_URL } from '@/lib/constants';
import { ArrowLeft, Maximize2, Info, BookOpen, Users, Save } from 'lucide-react';

export const metadata = {
  title: 'Friday Night Legacy — A Westvale Story',
  description:
    'A free choice-driven pixel-art story about Mason Reed’s senior season at Westvale High. Five episodes, 193 scenes, and a cast that remembers what you said. Play in your browser.',
  alternates: { canonical: '/games/friday-night-legacy' },
  openGraph: {
    title: 'Friday Night Legacy — A Westvale Story',
    description:
      'One senior year. A thousand things you can’t take back. A free pixel-art story game.',
    url: '/games/friday-night-legacy',
    type: 'website',
    images: [{ url: '/games/thumbs/friday-night-legacy.png', width: 640, height: 360 }],
  },
};

export default async function FridayNightLegacyPage() {
  const profile = await getProfile();
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'VideoGame',
    name: 'Friday Night Legacy',
    description:
      'A choice-driven pixel-art story about a senior season at Westvale High, told across five episodes and 193 scenes.',
    url: `${SITE_URL}/games/friday-night-legacy`,
    genre: ['Interactive Fiction', 'Sports'],
    applicationCategory: 'Game',
    operatingSystem: 'Web browser',
    playMode: 'SinglePlayer',
    publisher: { '@type': 'Organization', name: SITE.name, url: SITE_URL },
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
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
              Friday Night Legacy
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {profile ? (
              <span className="chip bg-emerald-500/15 text-emerald-300">
                <Save size={12} /> Progress saved to {profile.display_name.split(' ')[0]}
              </span>
            ) : (
              <Link
                href="/login?next=/games/friday-night-legacy"
                rel="nofollow"
                className="btn-primary btn-sm"
              >
                <Save size={13} /> Sign in to keep your progress
              </Link>
            )}
            <a
              href="/games/friday-night-legacy/index.html"
              target="_blank"
              rel="noopener noreferrer"
              className="btn border border-white/20 bg-white/5 btn-sm text-white hover:bg-white/10"
            >
              <Maximize2 size={13} /> Full screen
            </a>
          </div>
        </div>
      </div>

      {/*
        index.html spelled out on purpose. The static game lives under the
        same path as this route, and Next redirects a bare trailing slash
        back to the page — which would have loaded this page inside its own
        iframe.
      */}
      <iframe
        src="/games/friday-night-legacy/index.html"
        title="Friday Night Legacy"
        className="block h-[calc(100vh-110px)] min-h-[760px] w-full border-0"
      />

      <section className="border-t border-[var(--line)] bg-white">
        <div className="container-page max-w-3xl py-12">
          <h2 className="font-display text-[24px] font-bold text-navy">One senior year</h2>
          <p className="mt-3 text-[16px] leading-relaxed text-slate-700">
            You are Mason Reed, number 12, quarterback at Westvale High in a small Ohio town where
            the whole place turns out on a Friday. The story runs from the first morning of August
            camp through the end of the year, and it is told in scenes rather than seasons &mdash;
            a phone buzzing at 5:58 a.m., a conversation in a hallway, a decision you make in four
            seconds that the game does not forget.
          </p>

          <div className="card mt-8 flex gap-4 border-maize/40 bg-maize-50/60 p-5">
            <BookOpen size={20} className="mt-0.5 shrink-0 text-navy" />
            <div>
              <h3 className="font-display text-[16px] font-bold text-navy">Five episodes, 193 scenes</h3>
              <p className="mt-1.5 text-[14.5px] leading-relaxed text-navy-700">
                It is a single continuous story, not a set of levels. Choices carry: who you sat
                with, what you admitted, the thing you said when you were tired. There is no score
                and nothing to win. There is only what happened and what you did about it.
              </p>
            </div>
          </div>

          <h2 className="mt-10 font-display text-[24px] font-bold text-navy">What you keep track of</h2>
          <p className="mt-3 text-[16px] leading-relaxed text-slate-700">
            Along the top of the screen you&rsquo;ll find your arm, your reads, the coach&rsquo;s
            trust in you, and how much you&rsquo;re carrying. Below that are the people. The game
            keeps a journal of what happened, a yearbook of the moments that mattered, and a pocket
            of things you picked up and didn&rsquo;t throw away.
          </p>

          <div className="card mt-8 flex gap-4 p-5">
            <Users size={20} className="mt-0.5 shrink-0 text-navy" />
            <div>
              <h3 className="font-display text-[16px] font-bold text-navy">People remember</h3>
              <p className="mt-1.5 text-[14.5px] leading-relaxed text-slate-700">
                Avery, Riley, Noah, your sister Lucy, a coach who has seen a hundred of you come
                through. They text you. They bring things up weeks later. The story tracks who you
                became to each of them, and the ending knows the difference.
              </p>
            </div>
          </div>

          <div className="card mt-6 flex gap-4 p-5">
            <Info size={20} className="mt-0.5 shrink-0 text-navy" />
            <div>
              <h3 className="font-display text-[16px] font-bold text-navy">Your senior year is kept</h3>
              <p className="mt-1.5 text-[14.5px] leading-relaxed text-slate-700">
                The game autosaves as you go. Signed in, your senior year is kept to your account
                and follows you between devices &mdash; start on a laptop, finish on a phone.
                Signed out it still saves, but only in this browser, so clearing your site data
                will clear it. Settings has an export if you want a backup file either way.
                Westvale is fictional; so is everyone in it.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
