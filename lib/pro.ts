import { createPublicClient } from '@/lib/supabase/public';
import type { League, ProPlayer, ProSettings } from '@/lib/database.types';

/*
 * Explicit columns — pro_players has an `fts` tsvector (migration 010) that
 * nothing renders. `select('*')` shipped it for every player on the hub.
 */
const PLAYER_SELECT = `
  id, slug, name, league, position, pro_team, jersey_number, status,
  michigan_years, michigan_note, draft_year, draft_round, draft_pick,
  drafted_by, accolades, headshot_url, bio_html, is_highlight, sort_order,
  created_at, updated_at
`;

/**
 * Hand-entered league totals.
 *
 * These are the real numbers of Wolverines on NFL and NBA rosters, kept
 * separate from how many profiles exist on the site. The site will always be
 * behind reality, and showing a profile count next to the words "in the NFL"
 * would state something false. Blank hides the figure entirely.
 */
export async function getProSettings(): Promise<ProSettings | null> {
  const supabase = createPublicClient(300);
  const { data } = await supabase.from('pro_settings').select('*').maybeSingle();
  return (data as ProSettings) ?? null;
}

export const LEAGUES: { value: League; label: string; short: string }[] = [
  { value: 'nfl', label: 'National Football League', short: 'NFL' },
  { value: 'nba', label: 'National Basketball Association', short: 'NBA' },
];

export function leagueLabel(l: League) {
  return LEAGUES.find((x) => x.value === l)?.short ?? l.toUpperCase();
}

/** Everyone, for the hub. */
export async function getProPlayers(league?: League): Promise<ProPlayer[]> {
  const supabase = createPublicClient(300);
  let q = supabase.from('pro_players').select(PLAYER_SELECT);
  if (league) q = q.eq('league', league);
  const { data } = await q
    .order('is_highlight', { ascending: false })
    .order('sort_order')
    .order('name');
  return (data ?? []) as ProPlayer[];
}

export async function getProPlayer(slug: string): Promise<ProPlayer | null> {
  const supabase = createPublicClient(120);
  const { data } = await supabase
    .from('pro_players').select(PLAYER_SELECT).eq('slug', slug).maybeSingle();
  return (data as ProPlayer) ?? null;
}

/** Others in the same league, for the "more Wolverines" rail. */
export async function getTeammates(player: ProPlayer, limit = 6) {
  const supabase = createPublicClient(300);
  const { data } = await supabase
    .from('pro_players')
    .select('slug, name, pro_team, position, headshot_url')
    .eq('league', player.league)
    .neq('id', player.id)
    .order('is_highlight', { ascending: false })
    .order('name')
    .limit(limit);
  return (data ?? []) as Pick<
    ProPlayer, 'slug' | 'name' | 'pro_team' | 'position' | 'headshot_url'
  >[];
}

/**
 * Latest articles filed under the Pro Blue section.
 *
 * The hub is both a reference (player profiles) and a section front (writing
 * about those players). Showing the articles here is what ties the two
 * together and gives every new Pro Blue post an internal link from a page
 * that's already crawled.
 */
export async function getProArticles(limit = 4) {
  const supabase = createPublicClient(120);
  const { data } = await supabase
    .from('posts')
    .select('slug, title, excerpt, published_at, read_minutes')
    .eq('status', 'published')
    .eq('team', 'problue')
    .lte('published_at', new Date().toISOString())
    .order('published_at', { ascending: false })
    .limit(limit);
  return (data ?? []) as {
    slug: string; title: string; excerpt: string | null;
    published_at: string | null; read_minutes: number;
  }[];
}

/** Every player URL, for the sitemap. */
export async function getAllProPlayerPaths() {
  const supabase = createPublicClient(900);
  const { data } = await supabase
    .from('pro_players').select('slug, updated_at').limit(2000);
  return (data ?? []) as { slug: string; updated_at: string }[];
}

/** Group by pro team so the hub reads like a league, not a list. */
export function byTeam(players: ProPlayer[]) {
  const map = new Map<string, ProPlayer[]>();
  players.forEach((p) => {
    const key = p.pro_team?.trim() || 'Free agent';
    const list = map.get(key) ?? [];
    list.push(p);
    map.set(key, list);
  });
  return Array.from(map.entries()).sort((a, b) => a[0].localeCompare(b[0]));
}

/**
 * Roster standing, read back out of pro_team.
 *
 * The table has a `status` column, but it only distinguishes active from
 * retired; where a player actually stands — on the roster, on the practice
 * squad, on injured reserve, unsigned — has always been carried in the team
 * string, the way the NFL archive writes it ("Las Vegas Raiders (PS)").
 * Parsing it here means the filters and the cards agree, instead of each
 * page inventing its own rule.
 */
export type RosterStanding = 'active' | 'practice-squad' | 'injured-reserve' | 'free-agent';

export const STANDING_LABEL: Record<RosterStanding, string> = {
  active: 'Active',
  'practice-squad': 'Practice squad',
  'injured-reserve': 'Injured reserve',
  'free-agent': 'Free agent',
};

export function standing(p: Pick<ProPlayer, 'pro_team'>): RosterStanding {
  const t = (p.pro_team ?? '').trim();
  if (!t || /^free agent$/i.test(t)) return 'free-agent';
  if (/\(PS\)$|\(two-way\)$/i.test(t)) return 'practice-squad';
  if (/\(IR\)$|^injured reserve$/i.test(t)) return 'injured-reserve';
  return 'active';
}

/** The club on its own: "Las Vegas Raiders (PS)" -> "Las Vegas Raiders". */
export function teamName(p: Pick<ProPlayer, 'pro_team'>) {
  const t = (p.pro_team ?? '').trim();
  if (!t) return null;
  return t.replace(/\s*\((?:PS|IR|two-way)\)$/i, '').trim() || null;
}

/** Two letters for the monogram shown when there is no headshot. */
export function initials(name: string) {
  const parts = name.replace(/\b(Jr\.|Sr\.|II|III|IV)\b/g, '').trim().split(/\s+/);
  const first = parts[0]?.[0] ?? '';
  const last = parts.length > 1 ? parts[parts.length - 1][0] : '';
  return (first + last).toUpperCase();
}

/** "Round 1, Pick 10 · 2024 · Minnesota Vikings" */
export function draftLine(p: ProPlayer) {
  const bits: string[] = [];
  if (p.draft_round) {
    bits.push(p.draft_pick ? `Round ${p.draft_round}, Pick ${p.draft_pick}` : `Round ${p.draft_round}`);
  }
  if (p.draft_year) bits.push(String(p.draft_year));
  if (p.drafted_by) bits.push(p.drafted_by);
  return bits.join(' · ');
}

export function proTeaser(html: string, length = 180) {
  const text = html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  return text.length > length ? `${text.slice(0, length).trimEnd()}…` : text;
}
