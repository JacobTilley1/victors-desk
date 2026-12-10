'use client';

import { useProfile } from '@/lib/use-profile';

/**
 * Picks one of two renderings based on whether the viewer is signed in,
 * decided in the browser.
 *
 * The pattern it replaces: a page calling `await getProfile()` so it can show
 * "Scores saved to Jacob" instead of "Sign in to save". One cookie read, and
 * the whole route stops being cacheable — see app/api/me/route.ts for what
 * that cost across the site.
 *
 * `out` renders while the answer is still in flight as well as for a signed-
 * out viewer, which is the honest default: it is what a crawler sees and what
 * a first-time reader sees, and the only change when the answer lands is that
 * a signed-in reader's own state appears.
 *
 * `name` is handed to the `in` branch so a caller can greet someone without
 * needing the whole profile.
 */
export default function SignedInSwitch({
  in: whenIn,
  out: whenOut,
}: {
  in: (name: string) => React.ReactNode;
  out: React.ReactNode;
}) {
  const { profile, loading } = useProfile();
  if (loading || !profile) return <>{whenOut}</>;
  return <>{whenIn(profile.display_name)}</>;
}

/** Renders its children only for a viewer who is NOT signed in. */
export function SignedOutOnly({ children }: { children: React.ReactNode }) {
  const { profile, loading } = useProfile();
  if (loading || profile) return null;
  return <>{children}</>;
}

/** Renders its children only once we know the viewer IS signed in. */
export function SignedInOnly({ children }: { children: React.ReactNode }) {
  const { profile, loading } = useProfile();
  if (loading || !profile) return null;
  return <>{children}</>;
}
