import { useStore } from '../hooks/useStore';
import { info, priceOf, sections } from '../utils';

/**
 * Ticket pricing management page: configure per-stanca ticket prices for each match.
 */
export default function Pricing() {
  const { db, update } = useStore();

  const submit = (e, match) => {
    e.preventDefault();
    const prices = Object.fromEntries([...new FormData(e.target)].map(([k, v]) => [k, +v]));
    update(
      { matches: db.matches.map((x) => (x.id === match.id ? { ...x, prices } : x)) },
      `Prices updated for ${info(db, match).title}`
    );
  };

  return (
    <div className="grid gap-3 lg:grid-cols-2">
      {db.matches.map((m) => (
        <form key={m.id} className="card grid gap-2" onSubmit={(e) => submit(e, m)}>
          <b>
            {info(db, m).title}, {m.date}
          </b>
          {sections(info(db, m).stadium).map((s) => (
            <label key={s.name} className="flex justify-between text-sm">
              {s.name} (₹)
              <input
                className="inp w-28"
                name={s.name}
                type="number"
                min="1"
                required
                defaultValue={priceOf(m, s.name)}
              />
            </label>
          ))}
          <button type="submit" className="btn">
            Save prices
          </button>
        </form>
      ))}
    </div>
  );
}
