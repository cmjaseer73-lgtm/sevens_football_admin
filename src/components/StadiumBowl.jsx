import FootballPitch from './FootballPitch';

const BLEACHER_TEXTURE = {
  backgroundImage:
    'repeating-linear-gradient(0deg, rgba(255,255,255,0.03) 0px, rgba(255,255,255,0.03) 1px, transparent 1px, transparent 7px)',
};

/**
 * Floodlit, curved stadium-bowl layout arranging stancas around a central
 * Sevens football pitch in North, West, East, South, and VIP gallery zones.
 *
 * @param {object} props
 * @param {Array<object>} props.stancas - List of stanca objects containing a `position` field.
 * @param {(stanca: object, options: { vertical: boolean }) => React.ReactNode} props.renderStanca - Render prop for each stanca item.
 */
export default function StadiumBowl({ stancas, renderStanca }) {
  const byPos = {
    North: stancas.filter((s) => s.position === 'North'),
    South: stancas.filter((s) => s.position === 'South'),
    West: stancas.filter((s) => s.position === 'West'),
    East: stancas.filter((s) => s.position === 'East'),
    VIP: stancas.filter((s) => s.position === 'VIP'),
  };

  const pitchColSpan =
    byPos.West.length > 0 && byPos.East.length > 0
      ? 'lg:col-span-6'
      : byPos.West.length > 0 || byPos.East.length > 0
      ? 'lg:col-span-8'
      : 'lg:col-span-12';

  const sideColSpan = byPos.West.length > 0 && byPos.East.length > 0 ? 'lg:col-span-3' : 'lg:col-span-4';

  return (
    <div className="relative overflow-hidden rounded-[2.5rem] border border-slate-700/80 bg-gradient-to-b from-slate-900 via-slate-950 to-slate-900 p-4 shadow-2xl sm:p-6">
      {/* Subtle 4-corner stadium floodlight glow */}
      <div
        className="pointer-events-none absolute inset-0 opacity-70"
        style={{
          background:
            'radial-gradient(circle at 8% 8%, rgba(56,189,248,0.14), transparent 28%), radial-gradient(circle at 92% 8%, rgba(56,189,248,0.14), transparent 28%), radial-gradient(circle at 8% 92%, rgba(16,185,129,0.12), transparent 28%), radial-gradient(circle at 92% 92%, rgba(16,185,129,0.12), transparent 28%)',
        }}
      />

      {/* Inner stadium bowl ring */}
      <div className="relative z-10 grid gap-3.5 rounded-[2rem] border border-slate-800/90 bg-slate-900/50 p-3 backdrop-blur-sm sm:p-4">
        {/* North Stand Tier */}
        {byPos.North.length > 0 && (
          <div
            className="grid gap-2 rounded-t-[1.5rem] rounded-b-xl border border-slate-800 bg-slate-950/70 p-2.5"
            style={BLEACHER_TEXTURE}
          >
            <p className="text-center text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">
              North Stand
            </p>
            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-flow-col lg:auto-cols-fr lg:grid-cols-none">
              {byPos.North.map((s) => renderStanca(s, { vertical: false }))}
            </div>
          </div>
        )}

        {/* Middle Tier: West Stand | Sevens Football Ground | East Stand */}
        <div className="grid items-stretch gap-3 lg:grid-cols-12">
          {byPos.West.length > 0 && (
            <div
              className={`flex flex-col justify-center gap-2 rounded-xl border border-slate-800 bg-slate-950/70 p-2.5 ${sideColSpan}`}
              style={BLEACHER_TEXTURE}
            >
              <p className="text-center text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">
                West Stand
              </p>
              <div className="grid flex-1 gap-2.5">
                {byPos.West.map((s) => renderStanca(s, { vertical: true }))}
              </div>
            </div>
          )}

          {/* Track Apron + Pitch */}
          <div className={`flex items-center rounded-2xl border border-slate-800/80 bg-slate-950/50 p-2 ${pitchColSpan}`}>
            <FootballPitch />
          </div>

          {byPos.East.length > 0 && (
            <div
              className={`flex flex-col justify-center gap-2 rounded-xl border border-slate-800 bg-slate-950/70 p-2.5 ${sideColSpan}`}
              style={BLEACHER_TEXTURE}
            >
              <p className="text-center text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">
                East Stand
              </p>
              <div className="grid flex-1 gap-2.5">
                {byPos.East.map((s) => renderStanca(s, { vertical: true }))}
              </div>
            </div>
          )}
        </div>

        {/* South Stand Tier */}
        {byPos.South.length > 0 && (
          <div
            className="grid gap-2 rounded-b-[1.5rem] rounded-t-xl border border-slate-800 bg-slate-950/70 p-2.5"
            style={BLEACHER_TEXTURE}
          >
            <p className="text-center text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">
              South Stand
            </p>
            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-flow-col lg:auto-cols-fr lg:grid-cols-none">
              {byPos.South.map((s) => renderStanca(s, { vertical: false }))}
            </div>
          </div>
        )}

        {/* VIP Enclosure Tier */}
        {byPos.VIP.length > 0 && (
          <div
            className="grid gap-2 rounded-2xl border border-amber-500/35 bg-gradient-to-r from-amber-950/40 via-amber-900/20 to-amber-950/40 p-3"
            style={BLEACHER_TEXTURE}
          >
            <p className="text-center text-[10px] font-bold uppercase tracking-[0.22em] text-amber-300">
              VIP Enclosure
            </p>
            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-flow-col lg:auto-cols-fr lg:grid-cols-none">
              {byPos.VIP.map((s) => renderStanca(s, { vertical: false }))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
