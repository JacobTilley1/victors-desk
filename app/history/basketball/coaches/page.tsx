import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowLeft, ArrowRight, Trophy } from 'lucide-react';
import { SITE_URL } from '@/lib/constants';
import { recordLabel, winPct } from '@/lib/coaches';
import { BB_ROOT, getHoopsCoaches, getHoopsPages, hoopsTenure } from '@/lib/basketball';

/* Cached for an hour — see outputs/retune_ttl.mjs and lib/static-params.ts.
   Edits through the admin UI call revalidatePath and appear at once. */
export const revalidate = 3600;

const TITLE = 'Every Michigan Basketball Coach';
const DESCRIPTION =
  'Every head coach in Michigan men’s basketball history — how long they stayed, what they won, and where they left the program.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: `${BB_ROOT}/coaches` },
  openGraph: {
    title: TITLE, description: DESCRIPTION,
    url: `${SITE_URL}${BB_ROOT}/coaches`, type: 'website',
  },
};

export default async function BasketballCoachesIndex() {
  const [coaches, pages] = await Promise.all([getHoopsCoaches(), getHoopsPages()]);
  const page = pages.find((p) => p.slug === 'basketball-coaches');
  const current = coaches.find((c) => c.is_current);

  return (
    <>
      <section className="relative overflow-hidden bg-navy py-14 text-white">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_80%_-20%,rgba(255,203,5,0.24),transparent_58%)]" />
        <div className="field-grain absolute inset-0 opacity-70" />

        <div className="container-page relative">
          <nav aria-label="Breadcrumb" className="mb-6">
            <ol className="flex flex-wrap items-center gap-1.5 text-[13px] font-semibold text-slate-300">
              <li><Link href="/history" className="transition hover:text-maize">History</Link></li>
              <li aria-hidden className="text-slate-500">/</li>
              <li>
                <Link href={BB_ROOT} className="flex items-center gap-1 transition hover:text-maize">
                  <ArrowLeft size={13} /> Basketball
                </Link>
              </li>
            </ol>
          </nav>

          <span className="chip bg-maize text-navy-700">{page?.kicker ?? 'The men in charge'}</span>
          <h1 className="mt-3 max-w-3xl font-display text-[34px] font-bold leading-[1.08] tracking-tight sm:text-[44px]">
            {page?.title ?? TITLE}
          </h1>
          <p className="mt-4 max-w-2xl text-[17px] leading-relaxed text-slate-300">
            {page?.subtitle ?? DESCRIPTION}
          </p>

          {current && (
            <div className="mt-8 border-t border-white/15 pt-6">
              <p className="font-display text-[22px] font-bold leading-none text-maize">
                {current.name}
              </p>
              <p className="mt-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                Current head coach
              </p>
            </div>
          )}
        </div>
        <div className="absolute bottom-0 h-1.5 w-full bg-maize" />
      </section>

      <section className="container-page py-12">
        {page?.intro_html && (
          <div className="prose-mich mb-10 max-w-3xl" dangerouslySetInnerHTML={{ __html: page.intro_html }} />
        )}

        {coaches.length === 0 ? (
          <p className="text-[15px] text-slate-500">
            Coaches are being added one at a time. Check back shortly.
          </p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {coaches.map((c) => {
              const rec = recordLabel(c);
              const pct = winPct(c);
              return (
                <Link
                  key={c.slug}
                  href={`${BB_ROOT}/coaches/${c.slug}`}
                  className={`card-raised group block p-5 ${
                    c.is_highlight ? 'card-raised-featured' : ''
                  }`}
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="chip bg-navy text-maize font-mono">
                      {hoopsTenure(c.tenure_from, c.tenure_to, c.is_current)}
                    </span>
                    {c.national_titles > 0 && (
                      <span className="chip bg-maize-50 text-maize-700">
                        <Trophy size={11} /> {c.national_titles}
                      </span>
                    )}
                  </div>
                  <h2 className="mt-3 font-display text-[19px] font-bold leading-snug text-navy transition group-hover:text-navy-500">
                    {c.name}
                  </h2>
                  {c.era_title && (
                    <p className="mt-1.5 text-[13.5px] leading-snug text-slate-600">{c.era_title}</p>
                  )}
                  {rec && (
                    <p className="mt-3 font-mono text-[13px] text-slate-500">
                      {rec}
                      {pct ? ` (${pct})` : ''}
                    </p>
                  )}
                  <span className="mt-3 inline-flex items-center gap-1 text-[12.5px] font-bold text-navy-500">
                    Read more
                    <ArrowRight size={13} className="transition-transform group-hover:translate-x-0.5" />
                  </span>
                </Link>
              );
            })}
          </div>
        )}

        <p className="mt-10 text-[13.5px] text-slate-500">
          Football coaches are on{' '}
          <Link href="/history/coaches" className="font-bold text-navy-500 hover:underline">
            their own page
          </Link>
          .
        </p>
      </section>
    </>
  );
}
