import { NextResponse, type NextRequest } from 'next/server';
import { getMyAttendance } from '@/lib/attendance';
import { getProfile } from '@/lib/auth';
import type { HistorySport } from '@/lib/database.types';

/**
 * The viewer's own "I was there" entry for one game, or null.
 *
 * Split out of the game page for the same reason as /api/me: the entry is
 * per-viewer, so fetching it during the render made all 376 game pages
 * dynamic and uncacheable. The public fan count stays on the page, because
 * it is the same for everybody and belongs in the cached HTML.
 *
 * The row itself is protected by the owner-only policies from migration 020;
 * this route cannot return anybody else's notes even if asked to, because it
 * queries as the signed-in user.
 */
export const dynamic = 'force-dynamic';

const SPORTS = new Set<HistorySport>(['football', 'basketball']);

export async function GET(request: NextRequest) {
  const sport = request.nextUrl.searchParams.get('sport') ?? '';
  const slug = request.nextUrl.searchParams.get('slug') ?? '';

  /* Validated rather than trusted: these come from a query string. */
  if (!SPORTS.has(sport as HistorySport) || !/^[a-z0-9-]{3,80}$/.test(slug)) {
    return NextResponse.json({ error: 'bad request' }, { status: 400 });
  }

  /*
   * Both, and both are needed: getMyAttendance returns null for a signed-out
   * viewer AND for a signed-in one who has logged nothing, and the card draws
   * a different thing in each case — an invitation to sign in, or a button to
   * add an entry.
   */
  const [profile, entry] = await Promise.all([
    getProfile(),
    getMyAttendance(sport as HistorySport, slug),
  ]);

  return NextResponse.json(
    { signedIn: profile !== null, entry },
    { headers: { 'Cache-Control': 'private, no-store' } },
  );
}
