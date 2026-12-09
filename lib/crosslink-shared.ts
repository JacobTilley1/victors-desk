/**
 * The cross-linker: the part with no database in it.
 *
 * Turns the archive from a set of pages into something you can browse the way
 * you browse Wikipedia — a coach's page names his quarterbacks and they are
 * links, a season names its opponents and they are links, a player's page
 * names the seasons he played and they are links.
 *
 * Done at render time rather than by rewriting the stored HTML, for three
 * reasons. It cannot corrupt the archive, because the source of truth is
 * never touched. It keeps working when a season or a player is added later,
 * instead of needing another migration. And it is a pure function of
 * (html, dictionary), so it can be tested exhaustively — which matters,
 * because silently linking the wrong Michael Taylor is worse than linking
 * nothing.
 *
 * Kept apart from lib/crosslink.ts so a 'use client' component could import
 * these types; that file reaches a Supabase client. See
 * scripts/check-client-imports.mjs.
 */

export type LinkKind = 'coach' | 'player' | 'opponent' | 'season' | 'game';

export type LinkTarget = {
  /** the exact text to match, e.g. "Jim Harbaugh" */
  phrase: string;
  href: string;
  kind: LinkKind;
  /** the years this entity was around; used to break ties and reject anachronisms */
  firstYear: number | null;
  lastYear: number | null;
};

export type CrosslinkOptions = {
  /** the page doing the linking, so it never links to itself */
  selfHref?: string;
  /**
   * The name the page is about.
   *
   * selfHref alone is not enough. Jim Harbaugh has a coach page AND a
   * quarterback page; on the coach page the coach target is excluded by href,
   * the player target survives, and his own name ends up linking to his other
   * page — a self-link in all but URL. Blake Corum had the same problem across
   * the running-back and All-American directories. Suppressing the subject's
   * own name fixes both, and is right anyway: a page does not link the person
   * it is about.
   */
  selfName?: string;
  /** the year the page is about, for era-aware disambiguation */
  year?: number;
  /** how many links at most; a page of pure blue is unreadable */
  max?: number;
};

/* Tags whose text must never be touched: linking inside a heading looks
   wrong, and linking inside an existing anchor would nest anchors, which is
   invalid HTML and renders unpredictably. */
const SKIP_INSIDE = new Set(['a', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'script', 'style', 'code', 'pre']);

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Is this phrase safe to link at all?
 *
 * One-word names are rejected outright. "Moore" is Sherrone Moore, Denard
 * Robinson's position coach, a 1940s end and a verb; "Brown" is eleven
 * different Wolverines. A full name is specific enough to be worth the risk;
 * a surname is not, and a reader who wants the surname can follow the full
 * name earlier in the paragraph.
 */
export function isLinkablePhrase(phrase: string, kind?: LinkKind) {
  const trimmed = phrase.trim();
  const words = trimmed.split(/\s+/);

  /*
   * Opponents are the exception, and they have to be: most of them are one
   * word — Wisconsin, Rutgers, Alabama, USC, Purdue — and without them a game
   * write-up has nothing to link at all. That was six game pages with no
   * outbound links before this.
   *
   * The risk the two-word rule guards against does not apply here. Opponents
   * are a closed set read from the game log, and in a Michigan football
   * write-up "Wisconsin" is the football team, not a state or a person.
   * "Michigan" is excluded because it is the subject of every page on the
   * site, never the opponent.
   */
  if (kind === 'opponent') {
    if (/^michigan$/i.test(trimmed)) return false;
    return trimmed.length >= 3;
  }

  /*
   * People need a full name. "Moore" is Sherrone Moore, Denard Robinson's
   * position coach, a 1940s end and a verb; "Brown" is eleven different
   * Wolverines. A reader who wants the surname can follow the full name
   * earlier in the paragraph.
   */
  if (trimmed.length < 6) return false;
  if (words.length < 2) return false;
  return true;
}

/**
 * Build the match list: longest phrase first, so "Michigan State" is matched
 * before "Michigan" and "Donovan Peoples-Jones" before "Donovan".
 *
 * Phrases claimed by more than one target are dropped unless the page's year
 * picks a clear winner, because guessing which of two men a page meant is
 * exactly the error that is invisible once shipped.
 */
export function resolveTargets(targets: LinkTarget[], year?: number) {
  const byPhrase = new Map<string, LinkTarget[]>();
  for (const t of targets) {
    if (!isLinkablePhrase(t.phrase, t.kind)) continue;
    const key = t.phrase.toLowerCase();
    byPhrase.set(key, [...(byPhrase.get(key) ?? []), t]);
  }

  const resolved: LinkTarget[] = [];
  const ambiguous: string[] = [];

  /* Array.from rather than for-of over the Map: this project's tsconfig sets
     no target, so tsc checks against ES5 iteration rules. */
  for (const list of Array.from(byPhrase.values())) {
    if (list.length === 1) { resolved.push(list[0]); continue; }

    /* Same destination under two kinds (a man in two directories) — take the
       first, which the caller has already put in priority order. */
    const distinct = Array.from(
      new Map<string, LinkTarget>(list.map((t) => [t.href, t] as [string, LinkTarget])).values(),
    );
    if (distinct.length === 1) { resolved.push(distinct[0]); continue; }

    if (year !== undefined) {
      /*
       * Containment first, nearness second.
       *
       * This is what tells the two Jim Harbaughs apart. He is a Michigan
       * quarterback (1983-1986) and a Michigan head coach (2015-2023), so the
       * name has two pages and a plain ambiguity rule drops the single most
       * useful link in the modern decade. On a 2021 page only the coaching
       * span contains 2021, so the coach page wins; on a 1985 page only the
       * playing span does. The same holds for Harry Kipke, Bennie Oosterbaan
       * and Bump Elliott, who all played here and later coached here.
       */
      const contains = distinct.filter(
        (t) => (t.firstYear ?? -Infinity) <= year && year <= (t.lastYear ?? Infinity),
      );
      if (contains.length === 1) { resolved.push(contains[0]); continue; }

      /* Nobody contains it, or several do: fall back to who is closest. */
      const plausible = distinct.filter(
        (t) => (t.firstYear ?? -Infinity) - 4 <= year && year <= (t.lastYear ?? Infinity) + 4,
      );
      if (plausible.length === 1) { resolved.push(plausible[0]); continue; }
    }

    ambiguous.push(list[0].phrase);
  }

  resolved.sort((a, b) => b.phrase.length - a.phrase.length || a.phrase.localeCompare(b.phrase));
  return { resolved, ambiguous };
}

/**
 * Walk the HTML, linking the first mention of each target in ordinary text.
 *
 * A hand-rolled walk rather than a regex over the whole string: a regex
 * cannot tell "Harbaugh" in a paragraph from "Harbaugh" inside
 * href="/history/coaches/jim-harbaugh", and replacing the latter breaks the
 * link that is already there.
 */
export function crosslink(
  html: string,
  targets: LinkTarget[],
  opts: CrosslinkOptions = {},
): { html: string; linked: { phrase: string; href: string; kind: LinkKind }[] } {
  const { selfHref, year, max = 60 } = opts;
  if (!html) return { html, linked: [] };

  const selfKey = opts.selfName?.trim().toLowerCase();
  const { resolved } = resolveTargets(
    targets.filter((t) => t.href !== selfHref && t.phrase.trim().toLowerCase() !== selfKey),
    year,
  );
  if (resolved.length === 0) return { html, linked: [] };

  const pattern = new RegExp(
    `(?<![\\w-])(${resolved.map((t) => escapeRe(t.phrase)).join('|')})(?![\\w-])`,
    'g',
  );
  const lookup = new Map(resolved.map((t) => [t.phrase.toLowerCase(), t]));

  /*
   * Seed "already linked" with every href the stored HTML carries.
   *
   * The generated write-ups link some things themselves — a season's "at a
   * glance" table already links its head coach — and without this the prose
   * mention a paragraph later would be linked a second time to the same page.
   * It is also what makes the function idempotent: run it over its own
   * output and every target is already claimed.
   */
  const used = new Set<string>();
  const hrefRe = /href="([^"]*)"/g;
  let seen: RegExpExecArray | null;
  while ((seen = hrefRe.exec(html)) !== null) used.add(seen[1]);
  const linked: { phrase: string; href: string; kind: LinkKind }[] = [];
  const openTags: string[] = [];
  let out = '';
  let i = 0;

  while (i < html.length) {
    const lt = html.indexOf('<', i);

    /* ---- the text run before the next tag ---- */
    const text = html.slice(i, lt === -1 ? html.length : lt);
    if (text) {
      const blocked = openTags.some((t) => SKIP_INSIDE.has(t));
      if (blocked || linked.length >= max) {
        out += text;
      } else {
        out += text.replace(pattern, (whole) => {
          const t = lookup.get(whole.toLowerCase());
          if (!t) return whole;
          if (used.has(t.href)) return whole;
          if (linked.length >= max) return whole;
          used.add(t.href);
          linked.push({ phrase: whole, href: t.href, kind: t.kind });
          return `<a href="${t.href}" class="xlink" data-xkind="${t.kind}">${whole}</a>`;
        });
      }
    }
    if (lt === -1) break;

    /* ---- the tag itself, copied through untouched ---- */
    const gt = html.indexOf('>', lt);
    if (gt === -1) { out += html.slice(lt); break; }
    const tag = html.slice(lt, gt + 1);
    out += tag;

    const name = tag.match(/^<\/?\s*([a-zA-Z][a-zA-Z0-9]*)/)?.[1]?.toLowerCase();
    if (name && !/\/>$/.test(tag)) {
      if (tag.startsWith('</')) {
        const at = openTags.lastIndexOf(name);
        if (at >= 0) openTags.splice(at, 1);
      } else if (!VOID_TAGS.has(name)) {
        openTags.push(name);
      }
    }
    i = gt + 1;
  }

  return { html: out, linked };
}

/**
 * Link references to other seasons: "the 2021 season", "in 2018", "2023 team".
 *
 * Separate from the phrase dictionary because a bare year is not a name — it
 * needs context to be a reference rather than a number. "the 2021 season" is a
 * link; "2021 yards", "109,482 in 2021", "21-2021" and a year inside a date
 * are not. So this only fires on a small set of shapes that in this archive's
 * prose always mean the season.
 *
 * Years are the strongest connective tissue available here: nearly every page
 * mentions one, which is what turns a set of pages into something you can
 * actually browse.
 */
export function linkSeasonYears(
  html: string,
  availableYears: Set<number>,
  opts: {
    selfYear?: number;
    alreadyLinked?: Set<string>;
    max?: number;
    /** where a season lives, e.g. "/history/seasons" or the basketball one */
    root?: string;
  } = {},
): { html: string; linked: number[] } {
  if (!html || availableYears.size === 0) return { html, linked: [] };
  const { selfYear, alreadyLinked = new Set(), max = 12, root = '/history/seasons' } = opts;

  const used = new Set<string>(alreadyLinked);
  const hrefRe = /href="([^"]*)"/g;
  let seen: RegExpExecArray | null;
  while ((seen = hrefRe.exec(html)) !== null) used.add(seen[1]);

  const linked: number[] = [];

  /* "the 2021 season", "the 2021 team", "in 2021," / "in 2021." — and nothing
     that is part of a longer number, a date, or a score. */
  const pattern = /(?<![\d,–—-])((?:the\s+|in\s+)?)((?:19|20)\d{2})(?![\d,]|\s*(?:yards|rushing|passing|attendance))(\s+(?:season|team|campaign|Wolverines)\b)?/g;

  let out = '';
  let i = 0;
  const openTags: string[] = [];

  while (i < html.length) {
    const lt = html.indexOf('<', i);
    const text = html.slice(i, lt === -1 ? html.length : lt);
    if (text) {
      const blocked = openTags.some((t) => SKIP_INSIDE.has(t));
      out += blocked ? text : text.replace(pattern, (whole, lead, yr, trail) => {
        /* Only a shape that reads as a reference: either it is followed by
           "season"/"team", or preceded by "the"/"in". A naked year in the
           middle of a sentence is left alone. */
        if (!trail && !/\S/.test(lead ?? '')) return whole;
        const year = Number(yr);
        if (!availableYears.has(year)) return whole;
        if (year === selfYear) return whole;
        const href = `${root}/${year}`;
        if (used.has(href) || linked.length >= max) return whole;
        used.add(href);
        linked.push(year);
        return `${lead ?? ''}<a href="${href}" class="xlink" data-xkind="season">${yr}</a>${trail ?? ''}`;
      });
    }
    if (lt === -1) break;

    const gt = html.indexOf('>', lt);
    if (gt === -1) { out += html.slice(lt); break; }
    const tag = html.slice(lt, gt + 1);
    out += tag;
    const name = tag.match(/^<\/?\s*([a-zA-Z][a-zA-Z0-9]*)/)?.[1]?.toLowerCase();
    if (name && !/\/>$/.test(tag)) {
      if (tag.startsWith('</')) {
        const at = openTags.lastIndexOf(name);
        if (at >= 0) openTags.splice(at, 1);
      } else if (!VOID_TAGS.has(name)) {
        openTags.push(name);
      }
    }
    i = gt + 1;
  }

  return { html: out, linked };
}

const VOID_TAGS = new Set([
  'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input',
  'link', 'meta', 'source', 'track', 'wbr',
]);
