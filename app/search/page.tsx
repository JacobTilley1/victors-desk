import Link from 'next/link';
import { searchEverything, type SearchHit } from '@/lib/queries';
import PostCard from '@/components/post-card';
import Avatar from '@/components/avatar';
import EmptyState from '@/components/empty-state';
import { relative } from '@/lib/utils';
import {
  Archive, Award, FileText, MessageSquare, Search, SearchX, Trophy, UserRound,
} from 'lucide-react';

export const metadata = {
  title: 'Search',
  description:
    'Search everything on The Victors’ Desk — articles, forum threads, every season, every game, every coach, every All-American, every starting quarterback and every Wolverine in the pros.',
  alternates: { canonical: '/search' },
  // Search result pages shouldn't be indexed — they're infinite and thin.
  robots: { index: false, follow: true },
};

const PLACEHOLDER = 'Search articles, seasons, games, coaches, players…';

export default async function SearchPage({
  searchParams,
}: { searchParams: { q?: string } }) {
  const q = (searchParams.q ?? '').trim();
  const { posts, threads, archive, players } = await searchEverything(q);
  const total = posts.length + threads.length + archive.length + players.length;

  /*
   * The archive comes back as one list so the query stays simple, and is
   * split here for display: a reader scanning results wants the seasons
   * together, not interleaved with ninety game pages.
   */
  const seasons = archive.filter((h) => h.kind === 'season');
  const meetings = archive.filter((h) => h.kind === 'rivalry');
  const games = archive.filter((h) => h.kind === 'game');
  const coaches = archive.filter((h) => h.kind === 'coach');
  const honorees = archive.filter((h) => h.kind === 'honoree');

  return (
    <>
      <section className="border-b border-[var(--line)] bg-navy py-11 text-white">
        <div className="field-grain container-page">
          <h1 className="font-display text-[30px] font-bold sm:text-[36px]">Search</h1>
          <form action="/search" className="mt-5 flex max-w-xl gap-2">
            <div className="relative flex-1">
              <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                name="q"
                defaultValue={q}
                autoFocus
                placeholder={PLACEHOLDER}
                className="input border-white/15 bg-white/10 pl-10 text-white placeholder:text-slate-400 focus:bg-white focus:text-navy"
              />
            </div>
            <button className="btn-primary">Search</button>
          </form>
          {q && (
            <p className="mt-3 text-[13.5px] text-slate-300">
              {total} {total === 1 ? 'result' : 'results'} for &ldquo;{q}&rdquo;
            </p>
          )}
        </div>
      </section>

      <section className="container-page py-12">
        {!q ? (
          <EmptyState
            icon={<Search />}
            title="What are you looking for?"
            body="Searches everything: the full text of every article and forum thread, every season and game in the archive, every head coach, every All-American and starting quarterback, and every Wolverine in the NFL and NBA."
          />
        ) : total === 0 ? (
          <EmptyState
            icon={<SearchX />}
            title={`Nothing found for “${q}”`}
            body="Try fewer words, or a player, coach or opponent name."
            action={<Link href="/blog" className="btn-ghost btn-sm">Browse all stories</Link>}
          />
        ) : (
          <div className="space-y-12">
            {posts.length > 0 && (
              <div>
                <Heading icon={<FileText size={18} />} label="Articles" count={posts.length} />
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {posts.map((p) => <PostCard key={p.id} post={p} />)}
                </div>
              </div>
            )}

            <HitGroup icon={<Archive size={18} />} label="Seasons" hits={seasons} />
            <HitGroup icon={<Trophy size={18} />} label="Rivalry meetings" hits={meetings} />
            <HitGroup icon={<Archive size={18} />} label="Games" hits={games} />
            <HitGroup icon={<UserRound size={18} />} label="Coaches" hits={coaches} />
            <HitGroup icon={<Award size={18} />} label="Players in the archive" hits={honorees} />
            <HitGroup icon={<UserRound size={18} />} label="Pro Blue" hits={players} />

            {threads.length > 0 && (
              <div>
                <Heading icon={<MessageSquare size={18} />} label="Forum" count={threads.length} />
                <div className="card-raised divide-y divide-[var(--line)] overflow-hidden">
                  {threads.map((t) => (
                    <Link
                      key={t.id}
                      href={`/forum/thread/${t.id}`}
                      className="group flex items-start gap-4 p-5 transition hover:bg-maize-50/40"
                    >
                      <Avatar name={t.author?.display_name ?? 'Member'} url={t.author?.avatar_url} size={36} />
                      <div className="min-w-0 flex-1">
                        <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-maize-600">
                          {t.category?.name}
                        </p>
                        <h3 className="mt-1 font-display text-[16px] font-bold leading-snug text-navy transition group-hover:text-navy-500">
                          {t.title}
                        </h3>
                        <p className="mt-1 line-clamp-2 text-[13.5px] text-slate-500">{t.body}</p>
                        <p className="mt-1.5 text-[12px] text-slate-400">
                          {t.author?.display_name} &middot; {t.reply_count} replies &middot;{' '}
                          {relative(t.last_activity_at)}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </section>
    </>
  );
}

function Heading({
  icon, label, count,
}: { icon: React.ReactNode; label: string; count: number }) {
  return (
    <h2 className="mb-5 flex items-center gap-2 font-display text-[21px] font-bold text-navy">
      <span className="text-maize-600">{icon}</span>
      {label} <span className="text-[15px] font-semibold text-slate-400">({count})</span>
    </h2>
  );
}

/**
 * One block of archive results.
 *
 * Rows rather than cards: these are reference pages, and a reader scanning
 * twenty of them wants them to line up. The right-hand tag says which sport
 * or league it came from, because "1997" and "2026 vs. Ohio State" are
 * otherwise ambiguous now that both sports are in here.
 */
function HitGroup({
  icon, label, hits,
}: { icon: React.ReactNode; label: string; hits: SearchHit[] }) {
  if (hits.length === 0) return null;

  return (
    <div>
      <Heading icon={icon} label={label} count={hits.length} />
      <ul className="grid gap-2">
        {hits.map((h) => (
          <li key={`${h.kind}-${h.id}`}>
            <Link href={h.href} className="row-raised group flex items-start gap-4 px-5 py-3.5">
              <span className="min-w-0 flex-1">
                <span className="block font-display text-[16px] font-bold leading-snug text-navy transition group-hover:text-navy-500">
                  {h.title}
                </span>
                {h.meta && (
                  <span className="mt-0.5 block font-mono text-[12.5px] text-slate-500">
                    {h.meta}
                  </span>
                )}
                {h.teaser && (
                  <span className="mt-1 line-clamp-1 block text-[13px] text-slate-400">
                    {h.teaser}
                  </span>
                )}
              </span>
              <span className="chip shrink-0 bg-navy text-maize">{h.tag}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
