import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

/**
 * A section card on a sport's history hub.
 *
 * The hubs used to be a grid of white tiles with a small icon, which read as
 * a settings menu rather than as the front of an archive. This gives each one
 * a navy head with a motif drawn behind it, the icon at a size you can see,
 * and the number of things behind the door — which is the thing a reader
 * actually wants to know before clicking.
 *
 * Shared by football and basketball so the two hubs cannot drift apart.
 */

export type SectionMotif = 'yardlines' | 'hashmarks' | 'sideline' | 'court' | 'net' | 'ledger';

export default function SectionCard({
  href, icon, kicker, title, blurb, count, unit, featured,
}: {
  href: string;
  icon: React.ReactNode;
  kicker?: string | null;
  title: string;
  blurb?: string | null;
  count?: number | null;
  unit?: string;
  /** which pattern is drawn behind the head */
  featured?: SectionMotif;
}) {
  return (
    <Link href={href} className="card-raised group block overflow-hidden">
      <div className="relative h-[104px] overflow-hidden bg-navy">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_85%_130%,rgba(255,203,5,0.26),transparent_62%)]" />
        <Motif kind={featured ?? 'ledger'} />

        <div className="absolute inset-0 flex items-center justify-between px-6">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-maize text-navy-700 shadow-[0_8px_20px_-8px_rgba(255,203,5,0.8)] transition-transform duration-300 group-hover:-rotate-6">
            {icon}
          </span>

          {typeof count === 'number' && count > 0 && (
            <span className="text-right">
              <span className="block font-display text-[28px] font-bold leading-none text-white">
                {count}
              </span>
              {unit && (
                <span className="mt-1 block text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                  {unit}
                </span>
              )}
            </span>
          )}
        </div>
      </div>

      <div className="p-6">
        {kicker && (
          <p className="text-[10.5px] font-bold uppercase tracking-[0.18em] text-maize-700">
            {kicker}
          </p>
        )}
        <h2 className="mt-1.5 font-display text-[20px] font-bold leading-tight text-navy">
          {title}
        </h2>
        {blurb && (
          <p className="mt-2.5 text-[14px] leading-relaxed text-slate-500">{blurb}</p>
        )}

        <span className="mt-5 inline-flex items-center gap-1.5 text-[13px] font-bold text-navy-500 transition group-hover:text-navy">
          Open the record
          <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
        </span>
      </div>
    </Link>
  );
}

/*
 * Inline SVG rather than images: each is a handful of strokes, they have to
 * sit on navy at any width, and a raster would be another request and another
 * thing to keep at two densities.
 */
function Motif({ kind }: { kind: SectionMotif }) {
  const stroke = 'rgba(255,255,255,0.11)';
  /*
   * Straight-line patterns can be stretched to any aspect without looking
   * wrong, so they use "none" and fill the head exactly. Anything with a
   * curve in it — a trophy, a helmet, the arc of the key — has to keep its
   * proportions or it reads as a smear, so those are scaled and cropped.
   */
  const stretch = 'none';
  const keep = 'xMidYMid slice';

  if (kind === 'yardlines') {
    return (
      <svg viewBox="0 0 360 104" aria-hidden className="absolute inset-0 h-full w-full" preserveAspectRatio={stretch}>
        <g stroke={stroke} strokeWidth="2">
          {[40, 80, 120, 160, 200, 240, 280, 320].map((x) => (
            <line key={x} x1={x} y1="0" x2={x} y2="104" />
          ))}
        </g>
        {/* the hash marks that run down the middle of a field */}
        <g stroke={stroke} strokeWidth="2">
          {Array.from({ length: 17 }, (_, i) => 20 + i * 20).map((x) => (
            <line key={x} x1={x} y1="50" x2={x} y2="56" />
          ))}
        </g>
      </svg>
    );
  }

  if (kind === 'hashmarks') {
    /* two helmets facing off, reduced to their stripes */
    return (
      <svg viewBox="0 0 360 104" aria-hidden className="absolute inset-0 h-full w-full" preserveAspectRatio={keep}>
        <g stroke={stroke} strokeWidth="2" fill="none">
          <path d="M150 20 Q180 4 210 20" />
          <path d="M150 52 Q180 36 210 52" />
          <path d="M150 84 Q180 68 210 84" />
        </g>
        <line x1="180" y1="0" x2="180" y2="104" stroke="rgba(255,203,5,0.22)" strokeWidth="2" />
      </svg>
    );
  }

  if (kind === 'sideline') {
    /* a trophy's silhouette, implied by two handles and a base */
    return (
      <svg viewBox="0 0 360 104" aria-hidden className="absolute inset-0 h-full w-full" preserveAspectRatio={keep}>
        <g stroke={stroke} strokeWidth="2" fill="none">
          <path d="M168 26 h24 v18 a12 12 0 0 1 -24 0 z" />
          <path d="M168 30 a10 10 0 0 0 -10 10" />
          <path d="M192 30 a10 10 0 0 1 10 10" />
          <path d="M176 62 h8 M172 70 h16" />
        </g>
        <g stroke={stroke} strokeWidth="2">
          {[40, 90, 270, 320].map((x) => (
            <line key={x} x1={x} y1="0" x2={x} y2="104" />
          ))}
        </g>
      </svg>
    );
  }

  if (kind === 'court') {
    /* the top of the key */
    return (
      <svg viewBox="0 0 360 104" aria-hidden className="absolute inset-0 h-full w-full" preserveAspectRatio={keep}>
        <g fill="none" stroke={stroke} strokeWidth="2">
          <circle cx="180" cy="104" r="78" />
          <circle cx="180" cy="104" r="44" />
          <line x1="0" y1="78" x2="360" y2="78" />
        </g>
      </svg>
    );
  }

  if (kind === 'net') {
    /* a net, as a diamond lattice */
    return (
      <svg viewBox="0 0 360 104" aria-hidden className="absolute inset-0 h-full w-full" preserveAspectRatio={stretch}>
        <g stroke={stroke} strokeWidth="1.5">
          {Array.from({ length: 10 }, (_, i) => 20 + i * 36).map((x) => (
            <g key={x}>
              <line x1={x} y1="20" x2={x + 18} y2="104" />
              <line x1={x + 18} y1="20" x2={x} y2="104" />
            </g>
          ))}
          <line x1="0" y1="20" x2="360" y2="20" strokeWidth="2.5" />
        </g>
      </svg>
    );
  }

  /* ledger: ruled lines, the way a record book is ruled */
  return (
    <svg viewBox="0 0 360 104" aria-hidden className="absolute inset-0 h-full w-full" preserveAspectRatio={stretch}>
      <g stroke={stroke} strokeWidth="1.5">
        {[20, 38, 56, 74, 92].map((y) => (
          <line key={y} x1="0" y1={y} x2="360" y2={y} />
        ))}
      </g>
      <line x1="56" y1="0" x2="56" y2="104" stroke="rgba(255,203,5,0.2)" strokeWidth="2" />
    </svg>
  );
}
