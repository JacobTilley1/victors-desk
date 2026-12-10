'use client';

import { useProfile } from '@/lib/use-profile';

/**
 * Renders its children only for an admin, decided in the browser.
 *
 * Every history, game, coach and Pro Blue page used to call getProfile()
 * server-side purely to decide whether to draw a small "Edit" link. That one
 * cookie read made each of those routes dynamic, so none of them could be
 * cached and every request re-rendered the whole document at the origin —
 * see app/api/me/route.ts for what that cost.
 *
 * The control is chrome for one person, so it waits for the answer rather
 * than making 1,249 public pages uncacheable. Nothing is rendered while the
 * check is in flight, which also means an admin link never appears briefly
 * for a reader who is not one.
 *
 * This is not a security boundary, and was not one before either: the admin
 * routes and the row-level policies behind them are. It only decides whether
 * a link is drawn.
 */
export default function AdminOnly({ children }: { children: React.ReactNode }) {
  const { profile, loading } = useProfile();
  if (loading || !profile || profile.role === undefined) return null;
  if (profile.role !== 'admin' || profile.is_banned) return null;
  return <>{children}</>;
}
