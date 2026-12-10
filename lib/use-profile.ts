'use client';

import { useEffect, useState } from 'react';
import type { Profile } from '@/lib/database.types';

/**
 * The signed-in viewer, fetched after the page loads.
 *
 * Replaces passing `profile` down from a Server Component. See
 * app/api/me/route.ts for why: one `cookies()` call in a server render makes
 * that whole route uncacheable, and in the root layout it made the entire
 * site uncacheable.
 *
 * `loading` matters to callers. A signed-in-only control must render nothing
 * while it is true, not its signed-out state — otherwise every page flashes
 * a "Sign in" button at someone who is already signed in.
 *
 * One request per page load, shared by every caller on the page through the
 * module-level promise below, so the nav and an admin button do not ask
 * twice.
 */

let inflight: Promise<Profile | null> | null = null;
let resolved: { value: Profile | null } | null = null;

export function fetchProfile(): Promise<Profile | null> {
  if (resolved) return Promise.resolve(resolved.value);
  if (inflight) return inflight;

  inflight = fetch('/api/me', { credentials: 'same-origin' })
    .then((r) => (r.ok ? r.json() : { profile: null }))
    .then((d) => {
      resolved = { value: (d?.profile ?? null) as Profile | null };
      return resolved.value;
    })
    .catch(() => {
      /* An offline or failed check means "treat them as signed out" — never
         an error state in the chrome of every page. */
      resolved = { value: null };
      return null;
    })
    .finally(() => { inflight = null; });

  return inflight;
}

/** Call after a sign-in or sign-out so the next read is not stale. */
export function clearProfileCache() {
  resolved = null;
  inflight = null;
}

export function useProfile() {
  const [profile, setProfile] = useState<Profile | null>(resolved?.value ?? null);
  const [loading, setLoading] = useState(!resolved);

  useEffect(() => {
    let alive = true;
    fetchProfile().then((p) => {
      if (!alive) return;
      setProfile(p);
      setLoading(false);
    });
    return () => { alive = false; };
  }, []);

  return { profile, loading };
}
