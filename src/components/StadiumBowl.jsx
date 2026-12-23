import FootballPitch from './FootballPitch';

/**
 * Arranges stadium stancas around a central Sevens football ground
 * in North, West, East, South, and VIP gallery zones.
 *
 * @param {object} props
 * @param {Array<object>} props.stancas - List of stanca objects containing a `position` field.
 * @param {(stanca: object, options: { vertical: boolean }) => React.ReactNode} props.renderStanca - Render prop for each stanca item.
 * @param {'light' | 'dark'} [props.theme='light'] - Visual theme for container and zone labels.
 */
export default function StadiumBowl({ stancas, renderStanca, theme = 'light' }) {
  const byPos = {
    North: stancas.filter((s) => s.position === 'North'),
    South: stancas.filter((s) => s.position === 'South'),
    West: stancas.filter((s) => s.position === 'West'),
    East: stancas.filter((s) => s.position === 'East'),
    VIP: stancas.filter((s) => s.position === 'VIP'),
  };

  const isDark = theme === 'dark';
  const bowlCls = isDark
    ? 'border-slate-800 bg-slate-950 shadow-xl'
    : 'border-slate-200 bg-slate-50/80 shadow-sm';
  const labelCls = isDark ? 'text-slate-400' : 'text-slate-500';
  const vipCls = isDark
    ? 'border-amber-500/30 bg-amber-950/20'
    : 'border-amber-300/70 bg-amber-50/60';
  const vipLabelCls = isDark ? 'text-amber-300' : 'text-amber-700';

  const pitchColSpan =
    byPos.West.length > 0 && byPos.East.length > 0
      ? 'lg:col-span-6'
      : byPos.West.length > 0 || byPos.East.length > 0
      ? 'lg:col-span-8'
      : 'lg:col-span-12';

  const sideColSpan = byPos.West.length > 0 && byPos.East.length > 0 ? 'lg:col-span-3' : 'lg:col-span-4';

  return (
    <div className={`grid gap-3`}>
      {byPos.North.length > 0 && (
        <div className="gap-2 mx-auto w-1/3">
          
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-flow-col lg:auto-cols-fr lg:grid-cols-none">
            {byPos.North.map((s) => renderStanca(s, { vertical: false }))}
          </div>
        </div>
      )}

      <div className="flex justify-center gap-5 items-stretch ">
        {byPos.West.length > 0 && (
          <div className={`w-1/3 flex flex-col my-5 justify-center ${sideColSpan}`}>
            
            <div className="grid flex-1 gap-2.5">
              {byPos.West.map((s) => renderStanca(s, { vertical: true }))}
            </div>
          </div>
        )}

        <div className={`flex lg:col-span-6 items-center ${pitchColSpan}`}>
          <FootballPitch />
        </div>

        {byPos.East.length > 0 && (
          <div className={`w-1/3 flex flex-col justify-center my-5 ${sideColSpan}`}>
           
            <div className="grid flex-1 gap-2.5">
              {byPos.East.map((s) => renderStanca(s, { vertical: true }))}
            </div>
          </div>
        )}
      </div>

      {byPos.South.length > 0 && (
        <div className="grid gap-2 w-1/3 mx-auto">
          
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-flow-col lg:auto-cols-fr lg:grid-cols-none">
            {byPos.South.map((s) => renderStanca(s, { vertical: false }))}
          </div>
        </div>
      )}

      {byPos.VIP.length > 0 && (
        <div className={`mt-1 grid gap-2 rounded-xl w-1/2 mx-auto`}>
          
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-flow-col lg:auto-cols-fr lg:grid-cols-none">
            {byPos.VIP.map((s) => renderStanca(s, { vertical: false }))}
          </div>
        </div>
      )}
    </div>
  );
}
