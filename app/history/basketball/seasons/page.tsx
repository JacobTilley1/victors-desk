import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { SITE_URL } from '@/lib/constants';
import { entryTeaser } from '@/lib/history';
import { BB_ROOT, getHoopsSeasons, seasonLabel, seasonsByDecade } from '@/lib/basketball';

/* Cached for an hour — see outputs/retune_ttl.mjs and lib/static-params.ts.
   Edits through the admin UI call revalidatePath and appear at once. */
export const revalidate = 3600;

const TITLE = 'Every Michigan Basketball Season';
const DESCRIPTION =
  'Michigan men’s basketball year by year — record, Big Ten finish, postseason result and what each season was about.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: `${BB_ROOT}/seasons` },
  openGraph: {
    title: TITLE, description: DESCRIPTION,
    url: `${SITE_URL}${BB_ROOT}/seasons`, type: 'website',
  },
};

export default async function BasketballSeasonsIndex() {
  const { page, entries } = await getHoopsSeasons();
  const decades = seasonsByDecade(entries);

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

          <span className="chip bg-maize text-navy-700">{page?.kicker ?? 'Season by season'}</span>
          <h1 className="mt-3 max-w-3xl font-display text-[34px] font-bold leading-[1.08] tracking-tight sm:text-[44px]">
            {page?.title ?? TITLE}
          </h1>
          <p className="mt-4 max-w-2xl text-[17px] leading-relaxed text-slate-300">
            {page?.subtitle ?? DESCRIPTION}
          </p>
        </div>
        <div className="absolute bottom-0 h-1.5 w-full bg-maize" />
      </section>

      <section className="container-page py-12">
        {page?.intro_html && (
          <div className="prose-mich mb-10 max-w-3xl" dangerouslySetInnerHTML={{ __html: page.intro_html }} />
        )}

        {entries.length === 0 ? (
          <p className="text-[15px] text-slate-500">
            Seasons are being added one at a time. Check back shortly.
          </p>
        ) : (
          decades.map(([decade, seasons]) => (
            <div key={decade} className="mb-12">
              <h2 className="mb-4 font-display text-[22px] font-bold text-navy">
                The {decade}s
              </h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {seasons.map((e) => (
                  <Link
                    key={e.year}
                    href={`${BB_ROOT}/seasons/${e.year}`}
                    className={`card-raised group block p-5 ${
                      e.is_highlight ? 'card-raised-featured' : ''
                    }`}
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="chip bg-navy text-maize font-mono">{seasonLabel(e.year)}</span>
                      {e.record && (
                        <span className="chip bg-slate-100 text-slate-600 font-mono">{e.record}</span>
                      )}
                    </div>
                    <h3 className="mt-3 font-display text-[18px] font-bold leading-snug text-navy transition group-hover:text-navy-500">
                      {e.title ?? `${seasonLabel(e.year)} season`}
                    </h3>
                    {e.postseason && (
                      <p className="mt-1.5 text-[12.5px] font-semibold text-maize-700">{e.postseason}</p>
                    )}
                    {e.summary_html && (
                      <p className="mt-2 text-[14px] leading-relaxed text-slate-600">
                        {entryTeaser(e.summary_html, 130)}
                      </p>
                    )}
                    <span className="mt-3 inline-flex items-center gap-1 text-[12.5px] font-bold text-navy-500">
                      Read the season
                      <ArrowRight size={13} className="transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          ))
        )}
      </section>
    </>
  );
}
