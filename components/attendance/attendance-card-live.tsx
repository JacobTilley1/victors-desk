'use client';

import { useEffect, useState } from 'react';
import AttendanceCard from '@/components/attendance/attendance-card';
import type { GameAttendance, HistorySport } from '@/lib/database.types';

/**
 * AttendanceCard, with the per-viewer half fetched in the browser.
 *
 * The card needs two things the page cannot know without reading cookies:
 * whether the viewer is signed in, and what they have already logged for this
 * game. Asking for those during the render made every game page dynamic, so
 * none of the 376 of them could be cached — see app/api/me/route.ts.
 *
 * The public fan count still comes down in the cached HTML, because it is the
 * same number for everyone. Only the stub waits.
 */
export default function AttendanceCardLive(props: {
  sport: HistorySport;
  gameSlug: string;
  path: string;
  fans: number;
  matchup: string;
  dateLabel: string | null;
  venue: string | null;
}) {
  const [state, setState] = useState<{ signedIn: boolean; entry: GameAttendance | null } | null>(null);

  useEffect(() => {
    let alive = true;
    const url = `/api/attendance/mine?sport=${encodeURIComponent(props.sport)}`
      + `&slug=${encodeURIComponent(props.gameSlug)}`;
    fetch(url, { credentials: 'same-origin' })
      .then((r) => (r.ok ? r.json() : { signedIn: false, entry: null }))
      .then((d) => { if (alive) setState({ signedIn: !!d.signedIn, entry: d.entry ?? null }); })
      /* A failed check reads as signed out, which shows the invitation and
         the public tally — never an error in the page's furniture. */
      .catch(() => { if (alive) setState({ signedIn: false, entry: null }); });
    return () => { alive = false; };
  }, [props.sport, props.gameSlug]);

  /*
   * Rendered signed-out until the answer arrives. That is the right default:
   * it is what a crawler and a first-time reader see, it needs no placeholder
   * the size of the whole card, and the only change on arrival is that the
   * reader's own stub appears.
   */
  return (
    <AttendanceCard
      {...props}
      signedIn={state?.signedIn ?? false}
      entry={state?.entry ?? null}
    />
  );
}
