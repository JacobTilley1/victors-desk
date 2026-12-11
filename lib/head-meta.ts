import type { HistoryEntry, HistoryPage } from '@/lib/database.types';

/**
 * Titles and descriptions written for the search result rather than the page.
 *
 * A heading is written for someone who has already arrived: "Every Michigan
 * Season" is a fine <h1>. A result snippet has to do a different job — carry
 * the words that were actually typed, and give a reason to click instead of
 * reading the answer and moving on. Those two jobs pull apart, so the SEO
 * title is kept separate here rather than derived from the heading.
 *
 * The measurement that prompted this (Bing, 12 Sep – 11 Dec 2026):
 *
 *   /history/seasons        2,870 impressions   11 clicks   0.38%   pos 7.0
 *   /history/coaches          303 impressions    5 clicks   1.65%   pos 6.6
 *   /games/hardwood-dynasty 1,573 impressions  172 clicks  10.93%   pos 5.2
 *
 * /history/seasons alone was 41% of the site's impressions and 4% of its
 * clicks. Roughly 4–6% is the expected rate at position 7. The games, whose
 * titles name the thing people search for, ran at eleven. The difference is
 * not authority — same site, similar positions — it is what the snippet says.
 */

/**
 * Where the engines cut. Titles are rendered around 600px rather than by
 * character count, so 60 is a guide and not a boundary; descriptions are
 * truncated nearer 160. Overshooting a title is survivable, overshooting a
 * description means the last clause is replaced by an ellipsis, so the
 * important half goes first either way.
 */
export const TITLE_MAX = 60;
export const DESC_MAX = 158;

/**
 * Trim to `max` on a word boundary.
 *
 * Nothing is appended: an ellipsis inside a meta description just wastes
 * three of the characters the engine was going to spend on its own.
 */
export function clamp(text: string, max = DESC_MAX) {
  const s = text.replace(/\s+/g, ' ').trim();
  if (s.length <= max) return s;
  const cut = s.slice(0, max + 1);
  const at = cut.lastIndexOf(' ');
  return (at > max * 0.6 ? cut.slice(0, at) : s.slice(0, max)).replace(/[\s,;:—-]+$/, '');
}

/**
 * Join the parts that exist into one description that fits.
 *
 * Parts are dropped from the end until the rest fits, rather than the joined
 * string being cut wherever `max` happens to land. The first version of this
 * did the latter and produced
 *
 *   "... 34 written up so far. All-time"
 *
 * — a sentence beheaded one word in, with the figure that was the whole
 * reason for the clause missing. A description is a few independent clauses,
 * so losing a whole one is always better than losing half of one. Order the
 * parts most important first; `clamp` is only the backstop for a single part
 * that is itself too long.
 */
export function describe(parts: (string | null | undefined | false)[], max = DESC_MAX) {
  const kept = parts.filter(Boolean) as string[];
  while (kept.length > 1 && kept.join(' ').replace(/\s+/g, ' ').trim().length > max) {
    kept.pop();
  }
  return clamp(kept.join(' '), max);
}

const commas = (n: number) => n.toLocaleString('en-US');

/**
 * "1,012-358-36" from a page's all-time columns.
 *
 * No win percentage is computed here on purpose. The figure the page displays
 * comes out of `all_time_note`, and deriving a second one from the W-L-T
 * would eventually print a percentage that disagrees with the page beside it.
 */
export function allTimeRecord(page: Pick<HistoryPage, 'all_time_wins' | 'all_time_losses' | 'all_time_ties'>) {
  if (page.all_time_wins === null || page.all_time_losses === null) return null;
  const ties = page.all_time_ties ?? 0;
  return (
    `${commas(page.all_time_wins)}-${commas(page.all_time_losses)}` +
    (ties > 0 ? `-${commas(ties)}` : '')
  );
}

/** The real span of what is written up, which is not always `span_label`. */
export function writtenSpan(entries: Pick<HistoryEntry, 'year'>[]) {
  if (entries.length === 0) return null;
  let lo = entries[0].year;
  let hi = entries[0].year;
  for (const e of entries) {
    if (e.year < lo) lo = e.year;
    if (e.year > hi) hi = e.year;
  }
  return { first: lo, last: hi, count: entries.length };
}

/**
 * Keyword-bearing titles for the hub pages, keyed by `history_pages.slug`.
 *
 * These replace the stored title in the <head> only — the <h1> still reads
 * the way it was written. A slug that isn't listed keeps its stored title, so
 * adding a hub page needs no change here and gets no surprise rewrite.
 *
 * Each is phrased the way the query is typed. "Every Michigan Season" shares
 * no words with "michigan football record by year", which is the sort of
 * search the page was ranking seventh for.
 */
const HUB_TITLE: Record<string, string> = {
  seasons: 'Michigan Football Season by Season: Record by Year',
  'basketball-seasons': 'Michigan Basketball Season by Season: Record by Year',
  'the-game': 'Michigan vs. Ohio State: Every Game in The Game',
  'michigan-state': 'Michigan vs. Michigan State: Every Meeting',
  'basketball-results': 'Michigan Basketball Scores: Every Game, Year by Year',
  'basketball-coaches': 'Every Michigan Basketball Head Coach',
};

/**
 * What each hub offers, in the words that distinguish it from a bare list.
 *
 * Kept short on purpose: the span and the all-time record follow it, and the
 * three together have to come in under DESC_MAX or `describe` drops the
 * record — which is the most clickable thing in the sentence.
 */
const HUB_OFFER: Record<string, string> = {
  seasons: "every season's record, head coach and a written account",
  'basketball-seasons': "every season's record, head coach and a written account",
  'the-game': 'every meeting, with the score, the rankings and an account of the day',
  'michigan-state': 'every meeting, with the score, the venue and an account of the day',
  'basketball-results': 'every game, with the score, the opponent and the venue',
  'basketball-coaches': 'every head coach, with their tenure, record and titles',
};

/**
 * Head metadata for a `/history/[slug]` hub.
 *
 * The title is returned `absolute` when it is overridden, because the layout
 * template appends " · The Victors' Desk" — twenty characters that would push
 * these past the point where the engine truncates. The brand is worth those
 * characters on a page whose title is three words; it isn't here, and Google
 * appends the site name itself when it wants to.
 */
export function hubSeo(page: HistoryPage, entries: Pick<HistoryEntry, 'year'>[]) {
  const override = HUB_TITLE[page.slug];
  const span = writtenSpan(entries);
  const record = allTimeRecord(page);

  const description = describe([
    override && HUB_OFFER[page.slug]
      ? `Michigan ${page.sport === 'basketball' ? 'basketball' : 'football'} year by year: ${HUB_OFFER[page.slug]}.`
      : page.subtitle,
    /*
     * The span of the entries that exist, not `span_label`. The stored label
     * on /history/seasons read "1881-2025" while the written entries ran 1993
     * to 2026 — a description that promises a century of coverage and a page
     * that opens on the nineties is the kind of mismatch that earns a click
     * and loses it again two seconds later.
     */
    span ? `${span.first} to ${span.last}.` : null,
    record ? `All-time ${record}.` : null,
  ]);

  return {
    title: override ? { absolute: override } : page.title,
    description: description || page.title,
  };
}

/**
 * Head metadata for a single game at `/history/results/[slug]`.
 *
 * The score comes out of the title and stays in the description. A title of
 * "Michigan vs. Ohio State 2025: W 13-10" answers the query inside the result
 * — the searcher reads the number and never arrives — and the zero-click rows
 * in the Bing report are exactly that shape. The score is still in the
 * description, still in the body and still indexed, so nothing is given up on
 * relevance; what changes is that the title now offers the account as well as
 * the number.
 */
export function gameSeo(opts: {
  opponent: string;
  season: number;
  site: 'home' | 'away' | 'neutral' | string;
  score: string | null;
  venue: string | null;
  headline: string | null;
  stage: string | null;
  attendance: number | null;
}) {
  const facing = opts.site === 'away' ? 'at' : 'vs.';
  const title = `Michigan ${facing} ${opts.opponent}, ${opts.season}: Recap and Box Score`;

  /*
   * Each part is punctuated here rather than joined bare. `stage` and `venue`
   * are stored as fragments ("Big Ten", "Michigan Stadium, Ann Arbor"), and
   * running them together produced "Big Ten Michigan Stadium, Ann Arbor
   * 110,123 in attendance." — one sentence with no verb and no stops.
   */
  const sentence = (s: string | null) =>
    s ? (/[.!?]$/.test(s.trim()) ? s.trim() : `${s.trim()}.`) : null;

  const description = describe([
    opts.score ? `Final: ${opts.score}.` : null,
    sentence(opts.headline),
    sentence([opts.stage, opts.venue].filter(Boolean).join(' · ') || null),
    opts.attendance ? `Attendance ${commas(opts.attendance)}.` : null,
  ]);

  /*
   * A plain string, not `{ absolute }`. The caller decides whether the brand
   * suffix is appended, and Open Graph titles have to be strings either way.
   */
  return { title: clamp(title, 70), description };
}
