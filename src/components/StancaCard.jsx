import { Edit3, Trash2 } from 'lucide-react';

function getStatusBadge(stanca, compact) {
  if (stanca.total === 0 || stanca.available === 0) {
    return {
      label: 'Full',
      cls: compact
        ? 'bg-red-500/20 text-red-300 border-red-500/40'
        : 'bg-red-100 text-red-700 border-red-200',
      bar: 'bg-red-500',
    };
  }
  if (stanca.pct >= 70) {
    return {
      label: 'Filling Fast',
      cls: compact
        ? 'bg-amber-500/20 text-amber-300 border-amber-400/40'
        : 'bg-amber-100 text-amber-700 border-amber-200',
      bar: 'bg-amber-400',
    };
  }
  if (stanca.booked > 0) {
    return {
      label: 'Partially Booked',
      cls: compact
        ? 'bg-sky-500/20 text-sky-300 border-sky-400/40'
        : 'bg-blue-100 text-blue-700 border-blue-200',
      bar: compact ? 'bg-sky-400' : 'bg-blue-600',
    };
  }
  return {
    label: 'Available',
    cls: compact
      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40'
      : 'bg-emerald-100 text-emerald-700 border-emerald-200',
    bar: 'bg-emerald-500',
  };
}

/**
 * Admin management card for a single stadium stanca.
 * Uses a dark-glass stadium stand design in `compact` mode (for `StadiumBowl`)
 * and a clean light card in full mode (for Grid View).
 *
 * @param {object} props
 * @param {object} props.stanca - Stanca metrics object `{ name, position, total, booked, available, pct }`.
 * @param {boolean} props.isSelected - Whether this card is currently selected for detailed control.
 * @param {() => void} props.onSelect - Called when the card is clicked or activated via keyboard.
 * @param {() => void} props.onEdit - Called when the Edit button is clicked.
 * @param {() => void} props.onDelete - Called when the Delete button is clicked.
 * @param {boolean} [props.compact=false] - Uses dark-glass stadium stand styling for `StadiumBowl`.
 */
export default function StancaCard({ stanca, isSelected, onSelect, onEdit, onDelete, compact = false }) {
  const badge = getStatusBadge(stanca, compact);

  const containerCls = compact
    ? `rounded-xl border bg-slate-800/85 text-white backdrop-blur-md p-3 transition-all duration-200 hover:bg-slate-800 ${
        isSelected
          ? 'border-sky-400 ring-2 ring-sky-400/80 shadow-[0_0_24px_rgba(56,189,248,0.25)] scale-[1.01]'
          : 'border-slate-700/80 hover:border-slate-500'
      }`
    : `rounded-xl border bg-white p-4 transition-all hover:shadow-md ${
        isSelected
          ? 'border-blue-600 ring-2 ring-blue-600 shadow-md'
          : 'border-slate-200 hover:border-slate-300'
      }`;

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onSelect}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect();
        }
      }}
      className={`cursor-pointer ${containerCls}`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <h2 className={`truncate text-sm font-bold ${compact ? 'text-white' : 'text-slate-800'}`}>
              {stanca.name}
            </h2>
            {!compact && (
              <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium text-slate-600">
                {stanca.position}
              </span>
            )}
          </div>
          <span className={`mt-1 inline-block rounded-full border px-2 py-0.5 text-[10px] font-semibold ${badge.cls}`}>
            {badge.label}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-1" onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            title={`Edit ${stanca.name}`}
            className={
              compact
                ? 'rounded-lg border border-slate-600/80 bg-slate-900/60 p-1 text-slate-300 hover:bg-slate-700 hover:text-white'
                : 'alt p-1'
            }
            onClick={onEdit}
          >
            <Edit3 size={13} />
          </button>
          <button
            type="button"
            title={`Delete ${stanca.name}`}
            className={
              compact
                ? 'rounded-lg border border-slate-600/80 bg-slate-900/60 p-1 text-red-400 hover:bg-red-500/20 hover:text-red-300'
                : 'alt p-1 text-red-600 hover:bg-red-50'
            }
            onClick={onDelete}
          >
            <Trash2 size={13} />
          </button>
        </div>
      </div>

      {compact ? (
        <div className="mt-2.5 flex items-baseline justify-between text-xs">
          <span className="text-slate-300">
            <b className="text-sm text-emerald-400">{stanca.available}</b> / {stanca.total} free
          </span>
          <span className="text-[11px] font-medium text-slate-400">
            {stanca.booked} booked ({stanca.pct}%)
          </span>
        </div>
      ) : (
        <div className="mt-4 grid grid-cols-3 gap-2 rounded-lg bg-slate-50 p-2.5 text-center">
          <div>
            <p className="text-[11px] text-slate-500">Total</p>
            <p className="text-sm font-bold text-slate-800">{stanca.total}</p>
          </div>
          <div>
            <p className="text-[11px] text-slate-500">Booked</p>
            <p className="text-sm font-bold text-blue-600">{stanca.booked}</p>
          </div>
          <div>
            <p className="text-[11px] text-slate-500">Available</p>
            <p className="text-sm font-bold text-emerald-600">{stanca.available}</p>
          </div>
        </div>
      )}

      <div className={compact ? 'mt-2' : 'mt-3'}>
        {!compact && (
          <div className="mb-1 flex justify-between text-xs text-slate-600">
            <span>Occupancy</span>
            <span className="font-semibold">{stanca.pct}%</span>
          </div>
        )}
        <div className={`h-1.5 w-full overflow-hidden rounded-full ${compact ? 'bg-slate-700' : 'bg-slate-200'}`}>
          <div
            className={`h-full rounded-full transition-all duration-300 ${badge.bar}`}
            style={{ width: `${stanca.pct}%` }}
          />
        </div>
      </div>
    </div>
  );
}
