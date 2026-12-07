import Link from 'next/link';

/* Regenerate at most once a minute — see the note in app/blog/page.tsx. */
export const revalidate = 60;
import Image from 'next/image';
import { ArrowRight, Flame, MessageSquare, PenLine, Users, TrendingUp } from 'lucide-react';
import PostCard from '@/components/post-card';
import SectionHeading from '@/components/section-heading';
import TeamBadge from '@/components/team-badge';
import Avatar from '@/components/avatar';
import EmptyState from '@/components/empty-state';
import SubscribeForm from '@/components/subscribe-form';
import ArchiveRail from '@/components/archive-rail';
import ArcadeStrip from '@/components/games/arcade-strip';
import HistoryStrip from '@/components/history-strip';
import AdUnit from '@/components/ads/ad-unit';
import { getPublishedPosts, getRecentThreads, getCommentCounts, getSiteStats, getMostRead } from '@/lib/queries';
import { getProfile } from '@/lib/auth';
import { TEAMS } from '@/lib/constants';
import { formatDate, relative } from '@/lib/utils';

export const metadata = {
  alternates: { canonical: '/' },
};

export default async function HomePage() {
  const [{ posts }, threads, stats, profile, mostRead] = await Promise.all([
    getPublishedPosts({ limit: 10 }),
    getRecentThreads(5),
    getSiteStats(),
    getProfile(),
    getMostRead(5),
  ]);

  const counts = await getCommentCounts(posts.map((p) => p.id));
  const [lead, ...rest] = posts;

  /*
   * Below the lead story, the first few posts get full cards and the remainder
   * become compact rows. Only switch to rows once there are enough of them to
   * look like a list — a single stranded row under a divider reads as a bug.
   */
  const USE_ROWS_AFTER = 3;
  const showRows = rest.length > USE_ROWS_AFTER + 2;
  const secondary = showRows ? rest.slice(0, USE_ROWS_AFTER) : rest.slice(0, 9);
  const grid = showRows ? rest.slice(USE_ROWS_AFTER, 9) : [];

  return (
    <>
      {/* ---------------- HERO ---------------- */}
      <section className="relative overflow-hidden bg-navy text-white">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_75%_-10%,rgba(255,203,5,0.28),transparent_55%)]" />
        <div className="field-grain absolute inset-0 opacity-70" />
        <div className="absolute -left-24 top-1/3 h-72 w-72 rounded-full bg-maize/10 blur-3xl" />

        <div className="container-page relative py-16 sm:py-20 lg:py-24">
          <div className="grid items-center gap-12 lg:grid-cols-[1.15fr_0.85fr]">
            <div className="animate-fade-up">
              <span className="chip border border-maize/30 bg-maize/10 text-maize">
                <Flame size={13} /> Independent Wolverine coverage
              </span>

              <h1 className="mt-5 font-display text-[40px] font-bold leading-[1.05] tracking-tight sm:text-[54px] lg:text-[60px]">
                Michigan sports,
                <span className="block text-maize">told the right way.</span>
              </h1>

              <p className="mt-5 max-w-xl text-[17px] leading-relaxed text-slate-300">
                Long-form analysis, film breakdowns, recruiting intel and a community
                that actually knows the difference between a Cover 2 and a cover band.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link href="/blog" className="btn-primary px-5 py-3">
                  Read the latest <ArrowRight size={16} />
                </Link>
                <Link
                  href="/forum"
                  className="btn border border-white/20 bg-white/5 px-5 py-3 text-white backdrop-blur transition hover:border-maize/50 hover:bg-white/10"
                >
                  <Users size={16} /> Join the forum
                </Link>
              </div>

              {/*
                Member and thread counts are deliberately not shown here. Small
                numbers read as "nobody is here" and discourage sign-ups — the
                opposite of what social proof is for. Total reads grows fastest
                and is the most flattering true number we have. Threads only
                appear once there are enough to be worth pointing at.
              */}
              <dl className="mt-10 grid max-w-md grid-cols-3 gap-6 border-t border-white/10 pt-6">
                <Stat value={stats.posts} label="Stories" />
                <Stat value={stats.reads} label="Reads" />
                {stats.threads >= 5 ? (
                  <Stat value={stats.threads} label="Threads" />
                ) : (
                  <Stat value={new Date().getFullYear()} label="Season" />
                )}
              </dl>
            </div>

            {/* Lead story card */}
            <div className="animate-fade-up [animation-delay:120ms]">
              {lead ? (
                <Link
                  href={`/blog/${lead.slug}`}
                  className="group block overflow-hidden rounded-3xl border border-white/15 bg-white/5 backdrop-blur transition duration-300 hover:-translate-y-1.5 hover:border-maize/40 hover:shadow-[0_30px_80px_-30px_rgba(255,203,5,0.5)]"
                >
                  <div className="relative aspect-[16/10] overflow-hidden">
                    {lead.cover_image_url ? (
                      <Image
                        src={lead.cover_image_url}
                        alt={lead.title}
                        fill
                        priority
                        sizes="(max-width: 1024px) 100vw, 520px"
                        className="object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    ) : (
                      <div className="field-grain flex h-full w-full items-center justify-center bg-[linear-gradient(135deg,#0a3b6b,#00274D)]">
                        <span className="font-display text-7xl font-bold text-maize/25">M</span>
                      </div>
                    )}
                    <span className="absolute left-4 top-4 chip bg-maize text-navy-700">
                      Lead story
                    </span>
                  </div>
                  <div className="p-6">
                    <TeamBadge team={lead.team} />
                    <h2 className="mt-3 font-display text-[22px] font-bold leading-snug text-white transition group-hover:text-maize">
                      {lead.title}
                    </h2>
                    <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-300">
                      {lead.excerpt}
                    </p>
                    <div className="mt-4 flex items-center gap-2.5 border-t border-white/10 pt-4">
                      <Avatar name={lead.author?.display_name ?? 'Staff'} url={lead.author?.avatar_url} size={26} />
                      <span className="text-[13px] font-semibold text-white">
                        {lead.author?.display_name ?? 'Staff'}
                      </span>
                      <span className="text-[12px] text-slate-400">
                        · {formatDate(lead.published_at)} · {lead.read_minutes} min
                      </span>
                    </div>
                  </div>
                </Link>
              ) : (
                <div className="rounded-3xl border border-dashed border-white/25 bg-white/5 p-10 text-center backdrop-blur">
                  <PenLine className="mx-auto mb-3 text-maize" />
                  <p className="font-display text-lg font-bold">No stories yet</p>
                  <p className="mt-1.5 text-sm text-slate-300">
                    Publish your first post and it will headline right here.
                  </p>
                  <Link href="/write" className="btn-primary btn-sm mt-5">Write the first one</Link>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="h-1.5 w-full bg-maize" />
      </section>

      {/* ---------------- TEAM RAIL ---------------- */}
      <section className="border-b border-[var(--line)] bg-white/70">
        <div className="container-page flex gap-2 overflow-x-auto py-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <Link href="/blog" className="chip shrink-0 bg-navy text-maize">All coverage</Link>
          {TEAMS.map((t) => (
            <Link
              key={t.value}
              href={`/blog?team=${t.value}`}
              className="chip shrink-0 border border-[var(--line)] bg-white text-navy-700 transition hover:border-maize hover:bg-maize-50"
            >
              {t.label}
            </Link>
          ))}
        </div>
      </section>

      {/* ---------------- SECONDARY + FORUM ---------------- */}
      <section className="container-page py-14">
        <div className="grid gap-10 lg:grid-cols-[1fr_340px]">
          <div>
            <SectionHeading eyebrow="Fresh off the desk" title="Latest stories" href="/blog" />

            {posts.length === 0 ? (
              <EmptyState
                icon={<PenLine />}
                title="The desk is empty"
                body="Once posts are approved and published they will appear here."
                action={<Link href="/write" className="btn-primary btn-sm">Write a post</Link>}
              />
            ) : (
              <>
                {/* Column count follows the number of cards, so a leftover
                    card never sits stranded at half width. */}
                <div
                  className={`grid gap-6 ${
                    secondary.length === 1
                      ? 'sm:grid-cols-1'
                      : secondary.length === 2
                      ? 'sm:grid-cols-2'
                      : 'sm:grid-cols-2 lg:grid-cols-3'
                  }`}
                >
                  {secondary.map((p, i) => (
                    <div key={p.id} className="animate-fade-up" style={{ animationDelay: `${i * 70}ms` }}>
                      <PostCard post={p} commentCount={counts[p.id] ?? 0} />
                    </div>
                  ))}
                </div>

                {grid.length > 0 && (
                  <div className="mt-10 divide-y divide-[var(--line)] border-t border-[var(--line)]">
                    {grid.map((p) => (
                      <Link
                        key={p.id}
                        href={`/blog/${p.slug}`}
                        className="group flex items-start gap-5 py-5 transition"
                      >
                        <div className="min-w-0 flex-1">
                          <TeamBadge team={p.team} />
                          <h3 className="mt-2 font-display text-[17px] font-bold leading-snug text-navy transition group-hover:text-navy-500">
                            {p.title}
                          </h3>
                          <p className="mt-1.5 text-[13px] text-slate-500">
                            {p.author?.display_name ?? 'Staff'} · {formatDate(p.published_at)} · {p.read_minutes} min read
                          </p>
                        </div>
                        {/* `relative` is required: a fill image without a
                            positioned parent escapes and covers the nearest
                            positioned ancestor instead. */}
                        <div className="relative hidden h-20 w-28 shrink-0 overflow-hidden rounded-xl bg-navy sm:block">
                          {p.cover_image_url ? (
                                  <Image
                              src={p.cover_image_url}
                              alt={p.title}
                              fill
                              sizes="112px"
                              className="object-cover transition-transform duration-500 group-hover:scale-110"
                            />
                          ) : (
                            <div className="field-grain flex h-full w-full items-center justify-center bg-[linear-gradient(135deg,#0a3b6b,#00274D)]">
                              <span className="font-display text-2xl font-bold text-maize/30">M</span>
                            </div>
                          )}
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>

          {/* Sidebar */}
          <aside className="space-y-6">
            <div className="card overflow-hidden">
              <div className="flex items-center justify-between border-b border-[var(--line)] bg-navy px-5 py-3.5">
                <h3 className="font-display text-[15px] font-bold text-white">
                  <TrendingUp size={15} className="mr-1.5 inline text-maize" />
                  Live in the forum
                </h3>
                <Link href="/forum" className="text-[12px] font-semibold text-maize hover:underline">
                  All
                </Link>
              </div>

              {threads.length === 0 ? (
                <p className="px-5 py-8 text-center text-sm text-slate-500">
                  No threads yet — <Link href="/forum" className="font-semibold text-navy underline decoration-maize decoration-2">start one</Link>.
                </p>
              ) : (
                <ul className="divide-y divide-[var(--line)]">
                  {threads.map((t) => (
                    <li key={t.id}>
                      <Link href={`/forum/thread/${t.id}`} className="block px-5 py-3.5 transition hover:bg-maize-50/50">
                        <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-maize-600">
                          {t.category?.name}
                        </p>
                        <p className="mt-1 line-clamp-2 text-[14px] font-semibold leading-snug text-navy">
                          {t.title}
                        </p>
                        <p className="mt-1.5 flex items-center gap-2 text-[11.5px] text-slate-400">
                          <MessageSquare size={12} /> {t.reply_count}
                          <span>·</span>
                          {relative(t.last_activity_at)}
                        </p>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Write CTA */}
            {(!profile || profile.author_status !== 'approved') && (
              <div className="card relative overflow-hidden bg-navy p-6 text-white">
                <div className="absolute -right-8 -top-8 h-28 w-28 rounded-full bg-maize/20 blur-2xl" />
                <PenLine className="text-maize" size={22} />
                <h3 className="mt-3 font-display text-lg font-bold">Write for the Desk</h3>
                <p className="mt-1.5 text-[13.5px] leading-relaxed text-slate-300">
                  Know the program inside out? Pitch us. Approved writers publish under
                  their own byline.
                </p>
                <Link href={profile ? '/account' : '/login'} className="btn-primary btn-sm mt-4">
                  {profile ? 'Apply to write' : 'Sign in to apply'}
                </Link>
              </div>
            )}

            {mostRead.length > 0 && (
              <div className="card overflow-hidden">
                <div className="flex items-center gap-2 border-b border-[var(--line)] bg-maize px-5 py-3.5">
                  <Flame size={15} className="text-navy" />
                  <h3 className="font-display text-[15px] font-bold text-navy">Most read this week</h3>
                </div>
                <ol className="divide-y divide-[var(--line)]">
                  {mostRead.map((entry, i) => (
                    <li key={entry.post.id}>
                      <Link
                        href={`/blog/${entry.post.slug}`}
                        className="flex gap-3 px-5 py-3.5 transition hover:bg-maize-50/50"
                      >
                        <span className="font-display text-[20px] font-bold leading-none text-maize-600">
                          {i + 1}
                        </span>
                        <span className="min-w-0">
                          <span className="block line-clamp-2 text-[14px] font-semibold leading-snug text-navy">
                            {entry.post.title}
                          </span>
                          <span className="mt-1 block text-[11.5px] text-slate-400">
                            {entry.post.author?.display_name ?? 'Staff'} · {entry.post.read_minutes} min
                          </span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ol>
              </div>
            )}

            <SubscribeForm source="home" />

            {/* Below the newsletter block, so the ask that is actually worth
                something to the site comes first. */}
            <AdUnit slot="sidebar" minHeight={600} format="vertical" className="my-0" />

            <div className="card p-5">
              <h3 className="font-display text-[15px] font-bold text-navy">Browse by sport</h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {TEAMS.map((t) => (
                  <Link
                    key={t.value}
                    href={`/blog?team=${t.value}`}
                    className="chip border border-[var(--line)] bg-white text-navy-700 transition hover:border-maize hover:bg-maize-50"
                  >
                    {t.label}
                  </Link>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </section>

      {/*
        The archive.

        It is the biggest thing on the site and was reachable only from the
        nav, so it sits directly under the writing rather than at the bottom
        of the page — above the arcade and the archive rail, below the latest
        stories, which is still what people come to the front page for.
      */}
      <HistoryStrip />

      {/* ---------------- ARCADE ---------------- */}
      <ArcadeStrip />

      {/*
        Archive links from the home page.
        This is the most-crawled page on the site, so it's the best place to
        hand crawlers a path into deep history entries. The seed is today's
        date, so the four rotate daily — roughly 28 different entries a week
        get a link from here instead of the same four forever.
      */}
      <ArchiveRail seed={`home-${new Date().toISOString().slice(0, 10)}`} />
    </>
  );
}

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <div>
      <dt className="font-display text-[28px] font-bold leading-none text-maize">{value}</dt>
      <dd className="mt-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
        {label}
      </dd>
    </div>
  );
}
