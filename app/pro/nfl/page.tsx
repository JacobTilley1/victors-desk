import type { Metadata } from 'next';
import LeagueHub, { LEAGUE_COPY } from '@/components/pro/league-hub';
import { SITE_URL } from '@/lib/constants';

/* Regenerate at most once a minute — see the note in app/blog/page.tsx. */
export const revalidate = 60;

const copy = LEAGUE_COPY.nfl;

export const metadata: Metadata = {
  title: 'Pro Blue — Wolverines in the NFL',
  description: copy.description,
  alternates: { canonical: '/pro/nfl' },
  openGraph: {
    title: 'Pro Blue — Wolverines in the NFL',
    description: copy.description,
    url: `${SITE_URL}/pro/nfl`,
    type: 'website',
  },
};

export default function ProFootball() {
  return <LeagueHub league="nfl" />;
}
