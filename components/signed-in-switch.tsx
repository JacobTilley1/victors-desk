'use client';

import { useProfile } from '@/lib/use-profile';

/*
 * There is deliberately NO component here that takes a render function.
 *
 * The first version of this file exported one — `<SignedInSwitch in={(name)
 * => ...} out={...} />` — and it failed the build on all nine game pages:
 * "Functions cannot be passed directly to Client Components". A Server
 * Component's props to a Client Component have to serialise, so strings,
 * numbers, plain objects and JSX are fine and callbacks are not.
 *
 * Anything that needs the viewer's NAME owns its own markup instead; see
 * components/games/score-sync-badge.tsx. What is left here takes `children`,
 * which is JSX and crosses the boundary happily.
 */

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
