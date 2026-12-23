import { money } from '../utils';

function getStancaState(stanca) {
  if (stanca.available <= 0 || stanca.total <= 0) {
    return {
      key: 'full',
      label: 'Full',
      cardCls: 'border-red-500/40 bg-red-950/40 text-slate-400 cursor-not-allowed opacity-75',
      badgeCls: 'bg-red-500/20 text-red-300 border-red-500/40',
      barCls: 'bg-red-500',
    };
  }
  if (stanca.booked > 0) {
    return {
      key: 'partial',
      label: stanca.pct >= 75 ? 'Filling Fast' : 'Partially Booked',
      cardCls: 'border-amber-400/50 bg-slate-800/90 text-white hover:border-amber-300 hover:bg-slate-800',
      badgeCls: 'bg-amber-500/20 text-amber-300 border-amber-400/40',
      barCls: 'bg-amber-400',
    };
  }
  return {
    key: 'available',
    label: 'Available',
    cardCls: 'border-emerald-400/50 bg-slate-800/90 text-white hover:border-emerald-300 hover:bg-slate-800',
    badgeCls: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40',
    barCls: 'bg-emerald-400',
  };
}

/**
 * Interactive stanca tile rendered in the user-facing Stadium Gallery.
 *
 * @param {object} props
 * @param {object} props.stanca - Stanca availability & pricing object.
 * @param {boolean} props.isSelected - Whether this stanca is currently selected.
 * @param {(name: string) => void} props.onSelect - Callback invoked when an available stanca is clicked.
 * @param {boolean} [props.vertical=false] - Uses taller vertical layout for side galleries (East/West).
 */
export default function StancaTile({ stanca, isSelected, onSelect, vertical = false }) {
  const state = getStancaState(stanca);
  const isFull = state.key === 'full';

  return (
    <button
      type="button"
      onClick={() => !isFull && onSelect(stanca.name)}
      disabled={isFull}
      aria-pressed={isSelected}
      className={`group relative flex flex-col justify-between rounded-xl border-2 p-3 text-left transition-all duration-200 ${
        vertical ? 'min-h-[120px]' : ''
      } ${state.cardCls} ${
        isSelected
          ? 'scale-[1.01] border-yellow-400 bg-slate-800 ring-2 ring-yellow-400 shadow-lg shadow-yellow-500/10'
          : ''
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-1.5">
        <div>
          <p className="text-sm font-bold leading-tight">{stanca.name}</p>
          <p className="text-[11px] text-slate-400">{money(stanca.price)} / ticket</p>
        </div>
        <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${state.badgeCls}`}>
          {state.label}
        </span>
      </div>

      <div className="mt-3 grid gap-1.5">
        <div className="flex items-center justify-between text-xs">
          <span className="text-slate-300">
            <b className={isFull ? 'text-red-300' : 'text-emerald-300'}>{stanca.available}</b> / {stanca.total} left
          </span>
          <span className="text-[11px] text-slate-400">{stanca.pct}% booked</span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-700">
          <div
            className={`h-full rounded-full transition-all duration-300 ${state.barCls}`}
            style={{ width: `${stanca.pct}%` }}
          />
        </div>
      </div>
    </button>
  );
}
