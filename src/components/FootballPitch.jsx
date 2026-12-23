/**
 * Realistic SVG Sevens football pitch rendered at the center of the Stadium Arena.
 * Includes mowed grass stripes, corner arcs, penalty areas, goal nets, and center circle.
 *
 * @param {object} props
 * @param {string} [props.label='Sevens Football Ground'] - Badge label shown on the pitch apron.
 */
export default function FootballPitch({ label = 'Sevens Football Ground' }) {
  return (
    <div className="relative w-full overflow-hidden rounded-2xl border-2 border-emerald-400/40 bg-emerald-950/60 p-2 shadow-[0_0_40px_rgba(16,185,129,0.18)]">
      {/* Outer pitch turf */}
      <div className="relative flex min-h-[215px] w-full items-center justify-center overflow-hidden rounded-xl border border-emerald-300/60 bg-gradient-to-b from-emerald-600 via-emerald-500 to-emerald-600 p-3 shadow-inner">
        {/* Alternating mowed grass stripes */}
        <div
          className="pointer-events-none absolute inset-0 opacity-25"
          style={{
            backgroundImage:
              'repeating-linear-gradient(90deg, transparent, transparent 26px, rgba(6,78,59,0.55) 26px, rgba(6,78,59,0.55) 52px)',
          }}
        />
        {/* Subtle floodlight sheen */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(255,255,255,0.12) 0%, transparent 70%)',
          }}
        />

        {/* Crisp white pitch markings */}
        <svg
          viewBox="0 0 420 230"
          className="relative z-10 h-full w-full max-w-[400px] drop-shadow-[0_1px_2px_rgba(0,0,0,0.35)]"
          fill="none"
          stroke="rgba(255,255,255,0.92)"
          strokeWidth="2"
        >
          {/* Touchlines & goal lines */}
          <rect x="20" y="14" width="380" height="202" rx="2" />
          {/* Halfway line & center circle */}
          <line x1="210" y1="14" x2="210" y2="216" />
          <circle cx="210" cy="115" r="34" />
          <circle cx="210" cy="115" r="3" fill="white" />

          {/* Left penalty & 6-yard box + goal net */}
          <rect x="20" y="54" width="56" height="122" />
          <rect x="20" y="82" width="22" height="66" />
          <circle cx="58" cy="115" r="2" fill="white" />
          <path d="M 76 92 A 28 28 0 0 1 76 138" />
          <rect x="10" y="96" width="10" height="38" fill="rgba(255,255,255,0.15)" strokeWidth="1.5" />

          {/* Right penalty & 6-yard box + goal net */}
          <rect x="344" y="54" width="56" height="122" />
          <rect x="378" y="82" width="22" height="66" />
          <circle cx="362" cy="115" r="2" fill="white" />
          <path d="M 344 92 A 28 28 0 0 0 344 138" />
          <rect x="400" y="96" width="10" height="38" fill="rgba(255,255,255,0.15)" strokeWidth="1.5" />

          {/* Corner arcs */}
          <path d="M 20 24 A 10 10 0 0 0 30 14" />
          <path d="M 390 14 A 10 10 0 0 0 400 24" />
          <path d="M 20 206 A 10 10 0 0 1 30 216" />
          <path d="M 390 216 A 10 10 0 0 1 400 206" />
        </svg>

        <span className="pointer-events-none absolute bottom-2 rounded-full border border-white/15 bg-slate-950/65 px-3 py-0.5 text-[10px] font-semibold uppercase tracking-widest text-emerald-100 backdrop-blur-sm">
          {label}
        </span>
      </div>
    </div>
  );
}
