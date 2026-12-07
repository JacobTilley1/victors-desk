import Link from 'next/link';

/* Regenerate at most once a minute — see the note in app/blog/page.tsx. */
export const revalidate = 60;

import type { Metadata } from 'next';
import { getProPlayers, getProArticles, getProSettings } from '@/lib/pro';
import RosterBrowser from '@/components/pro/roster-browser';
import { getProfile, isAdmin } from '@/lib/auth';
import { SITE, SITE_URL } from '@/lib/constants';
import { PenLine } from 'lucide-react';


export const metadata: Metadata = {
  title: 'Pro Blue — Wolverines in the NFL and NBA',
  description:
    'Every former Michigan Wolverine playing in the NFL and NBA — where they went, what they did in Ann Arbor, and how they got drafted.',
  alternates: { canonical: '/pro' },
  openGraph: {
    title: 'Pro Blue — Wolverines in the NFL and NBA',
    description: 'Former Michigan Wolverines in the NFL and NBA.',
    url: `${SITE_URL}/pro`,
    type: 'website',
  },
};

export default async function ProHub() {
  const [players, articles, settings, profile] = await Promise.all([
    getProPlayers(),
    getProArticles(4),
    getProSettings(),
    getProfile(),
  ]);
  const admin = isAdmin(profile);

  /*
   * Two different numbers, deliberately not conflated.
   *
   * The header shows the real count of Wolverines on NFL and NBA rosters,
   * typed in by hand. How many profiles exist on the site is a separate,
   * smaller number and is labelled as such — writing "24 in the NFL" when
   * that's just how many pages have been built would be stating something
   * false, which is the mistake the history pages made before migration 008.
   */
  const hasFigures =
    settings?.nfl_active !== null && settings?.nfl_active !== undefined;
  const profileCount = players.length;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'Pro Blue — Wolverines in the NFL and NBA',
    url: `${SITE_URL}/pro`,
    publisher: { '@type': 'Organization', name: SITE.name, url: SITE_URL },
  };

  const breadcrumbs = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: 'Pro Blue' },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbs) }} />

      <section className="relative overflow-hidden bg-navy py-14 text-white">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_80%_-20%,rgba(255,203,5,0.24),transparent_58%)]" />
        <div className="field-grain absolute inset-0 opacity-70" />

        <div className="container-page relative">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-maize">
            Once a Wolverine
          </p>
          <h1 className="mt-2 max-w-3xl font-display text-[36px] font-bold leading-[1.08] tracking-tight sm:text-[48px]">
            Pro Blue
          </h1>
          <p className="mt-4 max-w-2xl text-[17px] leading-relaxed text-slate-300">
            Michigan doesn&rsquo;t stop mattering when they leave Ann Arbor. Every former
            Wolverine on an NFL or NBA roster, what they did here, and how they got there.
          </p>

          {(hasFigures || admin) && (
            <div className="mt-8 border-t border-white/15 pt-6">
              <div className="flex flex-wrap items-end gap-8">
                {hasFigures && (
                  <>
                    <Figure value={settings?.nfl_active ?? 0} label="In the NFL" accent />
                    <Figure value={settings?.nba_active ?? 0} label="In the NBA" />
                  </>
                )}
                {profileCount > 0 && (
                  <Figure value={profileCount} label="Profiles here" muted />
                )}
                {admin && (
                  <Link href="/pro/manage" className="btn-primary btn-sm ml-auto">
                    <PenLine size={14} /> Manage
                  </Link>
                )}
              </div>

              {settings?.figures_note && (
                <p className="mt-4 text-[12.5px] text-slate-400">{settings.figures_note}</p>
              )}
            </div>
          )}
        </div>
        <div className="absolute bottom-0 h-1.5 w-full bg-maize" />
      </section>

      {players.length === 0 ? (
        <section className="container-page py-12">
          <div className="card-raised px-6 py-16 text-center">
            <h2 className="font-display text-lg font-bold text-navy">Nothing here yet</h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-500">
              This page is built and ready &mdash; players get added one at a time.
            </p>
            {admin && (
              <Link href="/pro/manage" className="btn-primary btn-sm mt-5">
                <PenLine size={14} /> Add the first player
              </Link>
            )}
          </div>
        </section>
      ) : (
        <RosterBrowser players={players} />
      )}

      {/* Section front: the writing that goes with the profiles. */}
      {articles.length > 0 && (
        <section className="border-t border-[var(--line)] bg-slate-50/60">
          <div className="container-page py-12">
            <div className="flex flex-wrap items-center gap-4">
              <h2 className="font-display text-[24px] font-bold text-navy">
                Latest from Pro Blue
              </h2>
              <span className="h-px flex-1 bg-[var(--line)]" />
              <Link
                href="/blog?team=problue"
                className="text-[13px] font-bold text-navy-500 hover:underline"
              >
                All Pro Blue stories
              </Link>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {articles.map((a) => (
                <Link
                  key={a.slug}
                  href={`/blog/${a.slug}`}
                  className="card-raised group block p-5"
                >
                  <h3 className="font-display text-[17px] font-bold leading-snug text-navy transition group-hover:text-navy-500">
                    {a.title}
                  </h3>
                  {a.excerpt && (
                    <p className="mt-1.5 line-clamp-2 text-[14px] leading-relaxed text-slate-600">
                      {a.excerpt}
                    </p>
                  )}
                  <p className="mt-2.5 text-[12px] text-slate-400">
                    {a.published_at
                      ? new Date(a.published_at).toLocaleDateString('en-US', {
                          month: 'short', day: 'numeric', year: 'numeric',
                        })
                      : null}
                    {' · '}{a.read_minutes} min read
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}

function Figure({
  value, label, accent, muted,
}: { value: number; label: string; accent?: boolean; muted?: boolean }) {
  return (
    <div>
      <p
        className={`font-display font-bold leading-none ${
          muted ? 'text-[24px] text-slate-400' : 'text-[34px]'
        } ${accent ? 'text-maize' : muted ? '' : 'text-white'}`}
      >
        {value}
      </p>
      <p className="mt-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
        {label}
      </p>
    </div>
  );
}

