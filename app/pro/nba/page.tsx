import type { Metadata } from 'next';
import LeagueHub, { LEAGUE_COPY } from '@/components/pro/league-hub';
import { SITE_URL } from '@/lib/constants';

/* Regenerate at most once a minute — see the note in app/blog/page.tsx. */
/* Cached for an hour — see outputs/retune_ttl.mjs and lib/static-params.ts.
   Edits through the admin UI call revalidatePath and appear at once. */
export const revalidate = 3600;

const copy = LEAGUE_COPY.nba;

export const metadata: Metadata = {
  title: 'Pro Blue — Wolverines in the NBA',
  description: copy.description,
  alternates: { canonical: '/pro/nba' },
  openGraph: {
    title: 'Pro Blue — Wolverines in the NBA',
    description: copy.description,
    url: `${SITE_URL}/pro/nba`,
    type: 'website',
  },
};

export default function ProBasketball() {
  return <LeagueHub league="nba" />;
}
