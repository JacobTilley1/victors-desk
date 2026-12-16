import { createClient as createSupabaseClient } from '@supabase/supabase-js';

/**
 * A Supabase client holding the service role key.
 *
 * This one bypasses row level security, so it must never be reachable from a
 * browser. It exists for exactly one job: the private tables in
 * app/api/rooms, where the server has to read a room that no browser is
 * allowed to read. A card game only works if the deal lives somewhere the
 * players cannot reach, and `game_rooms` has RLS on with no policies to make
 * that true — which means the only key that opens it is this one.
 *
 * Rules for using it:
 *   - Server-only files. Never import it into anything with 'use client'.
 *   - Never widen its use to data a normal client could fetch. The regular
 *     server client and createPublicClient() exist for that, and they are
 *     safer because RLS still applies.
 *
 * Returns null when the key is not configured, which is the normal state of a
 * fresh checkout. Callers treat that as "online play is switched off" and say
 * so plainly rather than throwing — solo play does not need a database, and a
 * missing env var should not take the whole game page down with it.
 */
export function createServiceClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;

  return createSupabaseClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: (i: RequestInfo | URL, n?: RequestInit) => fetch(i, { ...n, cache: 'no-store' }) },
  });
}
