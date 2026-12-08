import Link from 'next/link';
import { ArrowRight, NotebookPen, Star, Ticket } from 'lucide-react';
import { attendanceTotals } from '@/lib/attendance';

/**
 * The box that advertises Games I've Attended, on both history hubs.
 *
 * Drawn as a ticket, same language as the block on a game page, so a reader
 * who has seen one recognises the other. The numbers are only shown once
 * there is something to show — "0 fans" is an advertisement for an empty
 * room.
 */
export default async function AttendedPromo({ sport }: { sport: 'football' | 'basketball' }) {
  const totals = await attendanceTotals();
  const browse = sport === 'football' ? 'game' : 'game';

  return (
    <div className="ticket relative mt-10 overflow-hidden">
      <div className="relative flex flex-wrap items-start justify-between gap-4 bg-navy px-6 py-5 text-white">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_88%_-40%,rgba(255,203,5,0.28),transparent_60%)]" />
        <div className="relative">
          <p className="flex items-center gap-2 text-[10.5px] font-bold uppercase tracking-[0.2em] text-maize">
            <Ticket size={13} /> For signed-in fans
          </p>
          <h2 className="mt-2 font-display text-[23px] font-bold leading-tight">
            Games I&rsquo;ve Attended
          </h2>
        </div>
        {totals.entries > 0 && (
          <p className="relative text-right text-[12px] text-slate-400">
            {totals.entries} {totals.entries === 1 ? 'game' : 'games'} logged so far
          </p>
        )}
      </div>

      <div className="ticket-perf" aria-hidden />

      <div className="bg-white px-6 py-6">
        <p className="max-w-2xl text-[15px] leading-relaxed text-slate-600">
          Were you there? Keep your own record alongside the archive&rsquo;s. Log the
          games you went to, down to the section, row and seat, note who you were with,
          and write down what you want to remember about the day.
        </p>

        <ul className="mt-5 grid gap-3 sm:grid-cols-3">
          <Point icon={<Ticket size={15} />} title="Your seat">
            Section, row and seat &mdash; or whichever of them you can still recall.
          </Point>
          <Point icon={<NotebookPen size={15} />} title="Your memory">
            A notes box that is yours alone. Nobody else ever sees what you write.
          </Point>
          <Point icon={<Star size={15} />} title="Your record">
            What you are in person, how many venues you&rsquo;ve been to, and the games
            you rated highest.
          </Point>
        </ul>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Link href="/history/attended" className="btn-primary btn-sm">
            <Ticket size={14} /> Open my collection
          </Link>
          <span className="text-[12.5px] text-slate-400">
            Or add one from the foot of any {browse} page.
          </span>
        </div>
      </div>
    </div>
  );
}

function Point({
  icon, title, children,
}: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <li className="rounded-xl border border-[var(--line)] bg-slate-50/70 p-4">
      <p className="flex items-center gap-2 font-display text-[14.5px] font-bold text-navy">
        <span className="text-maize-700">{icon}</span>
        {title}
      </p>
      <p className="mt-1.5 text-[13px] leading-relaxed text-slate-500">{children}</p>
    </li>
  );
}
