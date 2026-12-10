'use client';

import Link from 'next/link';
import { PenLine } from 'lucide-react';
import { useProfile } from '@/lib/use-profile';

/**
 * "Write for the Desk" — the home page's pitch to prospective writers.
 *
 * Hidden from anyone who is already an approved writer, which is the only
 * reason the home page used to call getProfile(). That one call made the
 * site's most-visited page — 185 KB of it — re-render at the origin on every
 * single request. See app/api/me/route.ts.
 *
 * Shown while the check is in flight and to signed-out readers, since they
 * are the audience for it; it disappears for the handful of people who
 * already have a byline.
 */
export default function WriteCta() {
  const { profile, loading } = useProfile();
  if (!loading && profile?.author_status === 'approved') return null;

  return (
    <div className="card relative overflow-hidden bg-navy p-6 text-white">
      <div className="absolute -right-8 -top-8 h-28 w-28 rounded-full bg-maize/20 blur-2xl" />
      <PenLine className="text-maize" size={22} />
      <h3 className="mt-3 font-display text-lg font-bold">Write for the Desk</h3>
      <p className="mt-1.5 text-[13.5px] leading-relaxed text-slate-300">
        Know the program inside out? Pitch us. Approved writers publish under
        their own byline.
      </p>
      <Link
        href={profile ? '/account' : '/login'}
        className="btn-primary btn-sm mt-4"
      >
        {profile ? 'Apply to write' : 'Sign in to apply'}
      </Link>
    </div>
  );
}
