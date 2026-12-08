'use client';

import { useState, useTransition } from 'react';
import Link from 'next/link';
import {
  Check, Loader2, MapPin, NotebookPen, Pencil, Star, Ticket, Trash2, Users, X,
} from 'lucide-react';
import { removeAttendance, saveAttendance } from '@/app/actions/attendance';
import type { GameAttendance, HistorySport } from '@/lib/database.types';

/**
 * "I was there" — the block at the foot of every game page.
 *
 * Drawn as a ticket stub, because that is what it is: the perforated edge is
 * a repeating radial-gradient on the divider, and the right-hand counterfoil
 * carries the seat. It is the one piece of the archive that belongs to the
 * reader rather than to the record, so it should not look like another
 * reference card.
 *
 * Three states: signed out (an invitation and the tally), signed in with
 * nothing logged (the invitation and a button), and logged (the stub, with
 * an edit form behind it).
 */

export default function AttendanceCard({
  sport, gameSlug, path, signedIn, entry, fans, matchup, dateLabel, venue,
}: {
  sport: HistorySport;
  gameSlug: string;
  /** the page to revalidate after a write */
  path: string;
  signedIn: boolean;
  entry: GameAttendance | null;
  /** how many fans have logged this game, including this one */
  fans: number;
  matchup: string;
  dateLabel: string | null;
  venue: string | null;
}) {
  const [open, setOpen] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const [section, setSection] = useState(entry?.section ?? '');
  const [rowLabel, setRowLabel] = useState(entry?.row_label ?? '');
  const [seat, setSeat] = useState(entry?.seat ?? '');
  const [companions, setCompanions] = useState(entry?.companions ?? '');
  const [rating, setRating] = useState<number | null>(entry?.rating ?? null);
  const [notes, setNotes] = useState(entry?.notes ?? '');

  function submit() {
    setErr(null);
    start(async () => {
      const res = await saveAttendance({
        sport, gameSlug, path, section, rowLabel, seat, companions, rating, notes,
      });
      if (res.ok) setOpen(false);
      else setErr(res.message ?? 'Could not save that.');
    });
  }

  function remove() {
    setErr(null);
    start(async () => {
      const res = await removeAttendance({ sport, gameSlug, path });
      if (res.ok) {
        setOpen(false);
        setSection(''); setRowLabel(''); setSeat('');
        setCompanions(''); setRating(null); setNotes('');
      } else {
        setErr(res.message ?? 'Could not remove that.');
      }
    });
  }

  const tally =
    fans > 0
      ? `${fans} ${fans === 1 ? 'fan has' : 'fans have'} logged this game`
      : 'Nobody has logged this one yet';

  return (
    <section className="border-t border-[var(--line)] bg-slate-50/60">
      <div className="container-page max-w-3xl py-12">
        <div className="ticket relative overflow-hidden">
          {/* ---- the stub head ---- */}
          <div className="relative flex flex-wrap items-start justify-between gap-4 bg-navy px-6 py-5 text-white">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_90%_-40%,rgba(255,203,5,0.26),transparent_60%)]" />
            <div className="relative">
              <p className="flex items-center gap-2 text-[10.5px] font-bold uppercase tracking-[0.2em] text-maize">
                <Ticket size={13} /> Games I&rsquo;ve Attended
              </p>
              <h2 className="mt-2 font-display text-[22px] font-bold leading-tight">
                {entry ? 'You were there' : 'Were you there?'}
              </h2>
            </div>
            <p className="relative text-right text-[12px] text-slate-400">
              {tally}
            </p>
          </div>

          {/* ---- the perforation ---- */}
          <div className="ticket-perf" aria-hidden />

          {/* ---- the body ---- */}
          <div className="bg-white px-6 py-6">
            {!signedIn ? (
              <div className="flex flex-wrap items-center justify-between gap-4">
                <p className="max-w-md text-[14.5px] leading-relaxed text-slate-600">
                  Sign in to log that you were at {matchup} &mdash; where you sat, who you
                  were with, and what you remember. Your seat and your notes stay private
                  to you.
                </p>
                <Link href={`/login?next=${encodeURIComponent(path)}`} rel="nofollow" className="btn-primary btn-sm">
                  <Ticket size={14} /> Sign in to log it
                </Link>
              </div>
            ) : !entry && !open ? (
              <div className="flex flex-wrap items-center justify-between gap-4">
                <p className="max-w-md text-[14.5px] leading-relaxed text-slate-600">
                  Add this one to your collection. Only you will ever see your seat and
                  your notes.
                </p>
                <button onClick={() => setOpen(true)} className="btn-primary btn-sm">
                  <Ticket size={14} /> I was at this game
                </button>
              </div>
            ) : open ? (
              <Form
                {...{
                  section, setSection, rowLabel, setRowLabel, seat, setSeat,
                  companions, setCompanions, rating, setRating, notes, setNotes,
                  pending, err, submit,
                  cancel: () => { setOpen(false); setErr(null); },
                  remove: entry ? remove : undefined,
                }}
              />
            ) : (
              <Stub
                entry={entry!}
                dateLabel={dateLabel}
                venue={venue}
                onEdit={() => setOpen(true)}
              />
            )}
          </div>
        </div>

        {signedIn && (
          <p className="mt-4 text-center text-[13px] text-slate-500">
            <Link href="/history/attended" className="font-bold text-navy-500 hover:underline">
              See everything you&rsquo;ve been to
            </Link>
          </p>
        )}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------- the stub */

function Stub({
  entry, dateLabel, venue, onEdit,
}: { entry: GameAttendance; dateLabel: string | null; venue: string | null; onEdit: () => void }) {
  const seat = [
    entry.section && ['Section', entry.section],
    entry.row_label && ['Row', entry.row_label],
    entry.seat && ['Seat', entry.seat],
  ].filter(Boolean) as [string, string][];

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-center gap-2 text-[13px] font-semibold text-[color:var(--win)]">
          <Check size={15} /> Logged
          {dateLabel && <span className="font-normal text-slate-400">&middot; {dateLabel}</span>}
        </div>
        <button
          onClick={onEdit}
          className="btn-ghost btn-sm"
        >
          <Pencil size={13} /> Edit
        </button>
      </div>

      {seat.length > 0 && (
        <dl className="mt-5 flex flex-wrap gap-x-10 gap-y-4">
          {seat.map(([label, value]) => (
            <div key={label}>
              <dd className="font-display text-[26px] font-bold leading-none text-navy">{value}</dd>
              <dt className="mt-1.5 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                {label}
              </dt>
            </div>
          ))}
          {entry.rating && (
            <div>
              <dd className="flex items-center gap-0.5">
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star
                    key={n}
                    size={17}
                    className={n <= entry.rating! ? 'fill-maize text-maize' : 'text-slate-200'}
                  />
                ))}
              </dd>
              <dt className="mt-1.5 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                Your rating
              </dt>
            </div>
          )}
        </dl>
      )}

      {venue && seat.length === 0 && (
        <p className="mt-4 flex items-center gap-1.5 text-[13.5px] text-slate-500">
          <MapPin size={14} className="text-maize-600" /> {venue}
        </p>
      )}

      {entry.companions && (
        <p className="mt-5 flex items-start gap-2 text-[14.5px] text-slate-700">
          <Users size={15} className="mt-0.5 shrink-0 text-maize-600" />
          <span>With {entry.companions}</span>
        </p>
      )}

      {entry.notes && (
        <blockquote className="mt-5 border-l-[3px] border-maize bg-maize-50/50 px-5 py-4">
          <p className="flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-[0.16em] text-maize-700">
            <NotebookPen size={12} /> What you remember
          </p>
          <p className="mt-2 whitespace-pre-wrap text-[15px] leading-relaxed text-navy-800">
            {entry.notes}
          </p>
        </blockquote>
      )}

      <p className="mt-5 text-[11.5px] text-slate-400">
        Private to you. Other readers only ever see that someone logged this game.
      </p>
    </div>
  );
}

/* ------------------------------------------------------------- the form */

function Form(p: {
  section: string; setSection: (v: string) => void;
  rowLabel: string; setRowLabel: (v: string) => void;
  seat: string; setSeat: (v: string) => void;
  companions: string; setCompanions: (v: string) => void;
  rating: number | null; setRating: (v: number | null) => void;
  notes: string; setNotes: (v: string) => void;
  pending: boolean; err: string | null;
  submit: () => void; cancel: () => void; remove?: () => void;
}) {
  return (
    <div>
      <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-maize-700">
        Where you sat
      </p>
      <div className="mt-2.5 grid gap-3 sm:grid-cols-3">
        <Field label="Section" value={p.section} onChange={p.setSection} placeholder="22" />
        <Field label="Row" value={p.rowLabel} onChange={p.setRowLabel} placeholder="40" />
        <Field label="Seat" value={p.seat} onChange={p.setSeat} placeholder="7" />
      </div>
      <p className="mt-2 text-[11.5px] text-slate-400">
        Leave any of these blank &mdash; student section, standing room and away ends
        don&rsquo;t always have all three.
      </p>

      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <div>
          <label className="label">Who you were with</label>
          <input
            value={p.companions}
            onChange={(e) => p.setCompanions(e.target.value)}
            placeholder="Dad and my brother"
            maxLength={160}
            className="input"
          />
        </div>
        <div>
          <span className="label">How was it?</span>
          <div className="flex items-center gap-1.5">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                aria-label={`${n} out of 5`}
                aria-pressed={p.rating === n}
                onClick={() => p.setRating(p.rating === n ? null : n)}
                className="rounded-md p-1 transition hover:scale-110"
              >
                <Star
                  size={24}
                  className={
                    p.rating !== null && n <= p.rating
                      ? 'fill-maize text-maize'
                      : 'text-slate-300'
                  }
                />
              </button>
            ))}
            {p.rating !== null && (
              <button
                type="button"
                onClick={() => p.setRating(null)}
                className="ml-1 text-[12px] text-slate-400 hover:text-navy"
              >
                clear
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="mt-5">
        <label className="label">What you remember</label>
        <textarea
          value={p.notes}
          onChange={(e) => p.setNotes(e.target.value)}
          rows={6}
          maxLength={4000}
          placeholder="The thing you'll still be telling people about in twenty years."
          className="input resize-y"
        />
        <p className="mt-1.5 text-[11.5px] text-slate-400">
          {p.notes.length}/4000 &middot; private to you
        </p>
      </div>

      {p.err && <p className="mt-3 text-[13px] font-medium loss">{p.err}</p>}

      <div className="mt-6 flex flex-wrap items-center gap-2.5">
        <button onClick={p.submit} disabled={p.pending} className="btn-primary btn-sm">
          {p.pending ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
          Save to my collection
        </button>
        <button onClick={p.cancel} disabled={p.pending} className="btn-ghost btn-sm">
          <X size={14} /> Cancel
        </button>
        {p.remove && (
          <button
            onClick={p.remove}
            disabled={p.pending}
            className="btn-sm ml-auto inline-flex items-center gap-1.5 text-[13px] font-semibold loss hover:underline"
          >
            <Trash2 size={13} /> Remove this game
          </button>
        )}
      </div>
    </div>
  );
}

function Field({
  label, value, onChange, placeholder,
}: { label: string; value: string; onChange: (v: string) => void; placeholder: string }) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        maxLength={24}
        className="input text-center font-mono text-[17px] font-bold tracking-wide"
      />
    </label>
  );
}
