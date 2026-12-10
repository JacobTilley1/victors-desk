'use client';

import Link from 'next/link';
import { Save } from 'lucide-react';
import { useProfile } from '@/lib/use-profile';

/**
 * "Scores saved to Jacob" / "Sign in to keep scores" — the badge in every
 * game's header.
 *
 * Self-contained on purpose. The obvious shape for this was a generic
 * switch taking a render function for the signed-in branch, so the page
 * could write the markup — and that is exactly what broke the build: a
 * Server Component cannot pass a FUNCTION as a prop to a Client Component
 * ("Functions cannot be passed directly to Client Components"). Nine game
 * pages failed to prerender on it.
 *
 * So the component owns its own markup and takes only strings. The rule is
 * worth remembering: a client component's props have to survive being
 * serialised, which means strings, numbers, plain objects and JSX — never a
 * callback.
 *
 * Renders the signed-out branch while the check is in flight, which is what
 * a first-time visitor and a crawler see anyway.
 */
export default function ScoreSyncBadge({ gameSlug }: { gameSlug: string }) {
  const { profile, loading } = useProfile();

  if (!loading && profile) {
    return (
      <span className="chip bg-emerald-500/15 text-emerald-300">
        <Save size={12} /> Scores saved to {profile.display_name.split(' ')[0]}
      </span>
    );
  }

  return (
    <Link
      href={`/login?next=/games/${gameSlug}`}
      rel="nofollow"
      className="btn-primary btn-sm"
    >
      <Save size={13} /> Sign in to keep scores
    </Link>
  );
}
