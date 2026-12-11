'use client';

import { useState, useTransition } from 'react';
import { RefreshCw } from 'lucide-react';
import { refreshArchive } from '@/app/actions/admin';

/**
 * Clears the archive's cached pages.
 *
 * The archive detail pages are cached for a day, which is what stopped ~2,400
 * of them being re-rendered on every single request. Edits made through the
 * admin UI purge themselves, so this is for the other way data arrives here:
 * SQL run straight against Supabase, which Next has no way to know about.
 */
export default function RefreshArchive() {
  const [pending, start] = useTransition();
  const [said, setSaid] = useState<string | null>(null);

  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        type="button"
        className="btn-ghost btn-sm"
        disabled={pending}
        onClick={() =>
          start(async () => {
            const r = await refreshArchive();
            setSaid(r.message);
          })
        }
      >
        <RefreshCw size={14} className={pending ? 'animate-spin' : undefined} />
        {pending ? 'Clearing…' : 'Refresh the archive'}
      </button>

      {said ? (
        <p className="text-[13px] text-slate-500">{said}</p>
      ) : (
        <p className="text-[13px] text-slate-500">
          Press this after loading seasons, games or players with SQL.
        </p>
      )}
    </div>
  );
}
