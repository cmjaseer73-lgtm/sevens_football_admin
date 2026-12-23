/**
 * Reusable KPI summary card with a colored left accent border.
 *
 * @param {object} props
 * @param {string} props.label - Metric label shown above the value.
 * @param {React.ReactNode} props.value - Primary metric value.
 * @param {string} [props.accentClass='border-l-emerald-500'] - Tailwind left-border color class.
 * @param {string} [props.valueClass='text-slate-800'] - Tailwind text color class for the value.
 */
export default function StatCard({ label, value, accentClass = 'border-l-emerald-500', valueClass = 'text-slate-800' }) {
  return (
    <div className={`card border-l-4 ${accentClass}`}>
      <p className="text-xs font-medium text-slate-500 sm:text-sm">{label}</p>
      <p className={`mt-1 text-2xl font-bold ${valueClass}`}>{value}</p>
    </div>
  );
}
