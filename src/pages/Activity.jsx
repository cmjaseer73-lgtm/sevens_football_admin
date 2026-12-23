import { useStore } from '../hooks/useStore';

/**
 * Admin activity log page showing chronological audit entries.
 */
export default function Activity() {
  const { db } = useStore();
  return (
    <div className="card">
      <h2 className="font-semibold">Activity log</h2>
      {db.logs.map((l, i) => (
        <p key={i} className="border-t py-2 text-sm">
          {l.text} <span className="text-slate-500">{l.at}</span>
        </p>
      ))}
      {!db.logs.length && <p>Changes you make will be listed here.</p>}
    </div>
  );
}
