'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { getProfile } from '@/lib/auth';
import type { HistorySport } from '@/lib/database.types';

/**
 * Saving and removing a fan's own attendance entry.
 *
 * Every write goes through the signed-in client, so row-level security is
 * what actually enforces ownership — the user_id below is a convenience for
 * the insert, not the thing standing between one fan and another's notes.
 */

const LIMITS = {
  section: 24,
  row_label: 16,
  seat: 16,
  companions: 160,
  notes: 4000,
};

const clean = (v: string | undefined | null, max: number) => {
  const t = (v ?? '').trim();
  if (!t) return null;
  return t.slice(0, max);
};

export type AttendanceInput = {
  sport: HistorySport;
  gameSlug: string;
  /** where the fan's page lives, so the right page is revalidated */
  path: string;
  section?: string;
  rowLabel?: string;
  seat?: string;
  companions?: string;
  rating?: number | null;
  notes?: string;
};

export async function saveAttendance(input: AttendanceInput) {
  const profile = await getProfile();
  if (!profile) return { ok: false, message: 'Sign in to log a game.' };
  if (profile.is_banned) return { ok: false, message: 'Your account is suspended.' };

  if (input.sport !== 'football' && input.sport !== 'basketball') {
    return { ok: false, message: 'Unknown sport.' };
  }
  if (!/^[a-z0-9-]{3,80}$/.test(input.gameSlug)) {
    return { ok: false, message: 'Unknown game.' };
  }

  const rating =
    input.rating === null || input.rating === undefined
      ? null
      : Math.min(5, Math.max(1, Math.round(input.rating)));

  const supabase = createClient();

  /*
   * Upsert on (user_id, sport, game_slug): logging a game you have already
   * logged is an edit. Without this, the unique index would just reject the
   * second save and the form would look broken.
   */
  const { error } = await supabase
    .from('game_attendance')
    .upsert(
      {
        user_id: profile.id,
        sport: input.sport,
        game_slug: input.gameSlug,
        section: clean(input.section, LIMITS.section),
        row_label: clean(input.rowLabel, LIMITS.row_label),
        seat: clean(input.seat, LIMITS.seat),
        companions: clean(input.companions, LIMITS.companions),
        rating,
        notes: clean(input.notes, LIMITS.notes),
      },
      { onConflict: 'user_id,sport,game_slug' },
    );

  if (error) return { ok: false, message: error.message };

  revalidatePath(input.path);
  revalidatePath('/history/attended');
  return { ok: true };
}

export async function removeAttendance(input: {
  sport: HistorySport;
  gameSlug: string;
  path: string;
}) {
  const profile = await getProfile();
  if (!profile) return { ok: false, message: 'Not signed in.' };

  const supabase = createClient();
  const { error } = await supabase
    .from('game_attendance')
    .delete()
    .eq('sport', input.sport)
    .eq('game_slug', input.gameSlug);

  if (error) return { ok: false, message: error.message };

  revalidatePath(input.path);
  revalidatePath('/history/attended');
  return { ok: true };
}
