import { NextResponse } from 'next/server';
import { getProfile } from '@/lib/auth';

/**
 * The signed-in viewer's profile, or null.
 *
 * This endpoint exists so that nothing else on the site has to read cookies
 * during a render.
 *
 * Reading cookies in a Server Component opts its whole route out of static
 * rendering, and `getProfile()` in the ROOT LAYOUT opted out every route on
 * the site — every request, including every crawler hit and every link
 * prefetch, re-rendered at the origin and shipped 60-550 KB of HTML from the
 * function to the edge. That is what Vercel bills as Fast Origin Transfer,
 * and it ran to about $30 in a month.
 *
 * So the per-viewer bits now ask for their own state after the page has
 * loaded. This route is deliberately the only dynamic thing left: it reads
 * cookies, it is never cached, and it returns a few hundred bytes of JSON
 * instead of a whole document.
 */
export const dynamic = 'force-dynamic';

export async function GET() {
  const profile = await getProfile();

  return NextResponse.json(
    { profile },
    {
      headers: {
        /*
         * Per-viewer and never shared. `private` keeps it out of any shared
         * cache; no-store keeps it out of the browser's too, so signing out
         * cannot leave a stale identity behind.
         */
        'Cache-Control': 'private, no-store',
      },
    },
  );
}
