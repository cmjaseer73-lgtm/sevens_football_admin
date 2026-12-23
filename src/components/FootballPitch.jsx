/**
 * Visual SVG Sevens football ground rendered at the center of the Stadium Gallery.
 *
 * @param {object} props
 * @param {string} [props.label='Sevens Football Ground'] - Badge label shown at the bottom of the pitch.
 */
export default function FootballPitch() {
  return (
    <div className="relative flex mx-auto items-center justify-center overflow-hidden rounded-2xl border-2 border-emerald-300/70 bg-gradient-to-b from-emerald-700 via-emerald-600 to-emerald-700 shadow-inner">
      <div
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            'repeating-linear-gradient(90deg, transparent, transparent 28px, rgba(0,0,0,0.35) 28px, rgba(0,0,0,0.35) 56px)',
        }}
      />
      <svg
        viewBox="0 0 400 220"
        className="relative z-10 h-full w-full max-w-[500px]"
        fill="none"
        stroke="rgba(255,255,255,0.85)"
        strokeWidth="2"
      >
        <rect x="14" y="14" width="372" height="192" rx="2" />
        <line x1="200" y1="14" x2="200" y2="206" />
        <circle cx="200" cy="110" r="34" />
        <circle cx="200" cy="110" r="2.5" fill="white" />
        <rect x="14" y="54" width="54" height="112" />
        <rect x="14" y="82" width="20" height="56" />
        <path d="M 68 88 A 28 28 0 0 1 68 132" />
        <rect x="332" y="54" width="54" height="112" />
        <rect x="366" y="82" width="20" height="56" />
        <path d="M 332 88 A 28 28 0 0 0 332 132" />
      </svg>
      
    </div>
  );
}
