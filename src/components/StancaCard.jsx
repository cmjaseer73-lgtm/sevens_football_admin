import { Edit3, Trash2 } from 'lucide-react';

function getStatusBadge(stanca) {
  if (stanca.total === 0 || stanca.available === 0) {
    return { label: 'Full', cls: 'bg-red-100 text-red-700 border-red-200', bar: 'bg-red-500' };
  }
  if (stanca.pct >= 70) {
    return { label: 'Filling Fast', cls: 'bg-amber-100 text-amber-700 border-amber-200', bar: 'bg-amber-500' };
  }
  if (stanca.booked > 0) {
    return { label: 'Partially Booked', cls: 'bg-blue-100 text-blue-700 border-blue-200', bar: 'bg-blue-600' };
  }
  return { label: 'Available', cls: 'bg-emerald-100 text-emerald-700 border-emerald-200', bar: 'bg-emerald-500' };
}

/**
 * Admin management card for a single stadium stanca.
 * Supports `compact` mode for tight stadium bowl slots and full mode for grid view.
 *
 * @param {object} props
 * @param {object} props.stanca - Stanca metrics object `{ name, position, total, booked, available, pct }`.
 * @param {boolean} props.isSelected - Whether this card is currently selected for detailed control.
 * @param {() => void} props.onSelect - Called when the card is clicked or activated via keyboard.
 * @param {() => void} props.onEdit - Called when the Edit button is clicked.
 * @param {() => void} props.onDelete - Called when the Delete button is clicked.
 * @param {boolean} [props.compact=false] - Uses a denser layout suited for the stadium bowl view.
 */
export default function StancaCard({ stanca, isSelected, onSelect, onEdit, onDelete, compact = false }) {
  const badge = getStatusBadge(stanca);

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
      className={`cursor-pointer rounded-xl border bg-white transition-all hover:shadow-md ${
        compact ? 'p-3' : 'p-4'
      } ${
        isSelected
          ? 'border-blue-600 ring-2 ring-blue-600 shadow-md'
          : 'border-slate-200 hover:border-slate-300'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <h2 className="truncate text-sm font-bold text-slate-800">{stanca.name}</h2>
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
          <button type="button" title={`Edit ${stanca.name}`} className="alt p-1" onClick={onEdit}>
            <Edit3 size={13} />
          </button>
          <button
            type="button"
            title={`Delete ${stanca.name}`}
            className="alt p-1 text-red-600 hover:bg-red-50"
            onClick={onDelete}
          >
            <Trash2 size={13} />
          </button>
        </div>
      </div>

      {compact ? (
        <div className="mt-2.5 flex items-baseline justify-between text-xs">
          <span className="text-slate-600">
            <b className="text-sm text-emerald-600">{stanca.available}</b> / {stanca.total} free
          </span>
          <span className="text-[11px] font-medium text-slate-500">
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
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
          <div
            className={`h-full rounded-full transition-all duration-300 ${badge.bar}`}
            style={{ width: `${stanca.pct}%` }}
          />
        </div>
      </div>
    </div>
  );
}
