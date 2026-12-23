import { useState } from 'react';
import Chart from '../components/Chart';
import { useStore } from '../hooks/useStore';
import { csv, info, live, money, sections, STAND } from '../utils';
import { series } from '../utils/reports';
import { getStancaBookedCount } from '../utils/stanca';

/**
 * Analytics & Reports page: filter by date range/period, inspect charts, and export CSVs.
 */
export default function Reports() {
  const { db } = useStore();
  const [period, setPeriod] = useState('Daily');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');

  const filteredBookings = live(db).filter((b) => (!from || b.date >= from) && (!to || b.date <= to));
  const scopedDb = { ...db, bookings: filteredBookings };

  const byMatch = db.matches.map((m) => {
    const summary = info(scopedDb, m);
    return {
      name: summary.title,
      Tickets: summary.booked,
      Revenue: summary.revenue,
      Available: info(db, m).available,
    };
  });

  const gallery = {};
  db.matches.forEach((m) =>
    sections(info(db, m).stadium).forEach((s) => {
      const name = s.name;
      gallery[name] ??= { name, Booked: 0, Available: 0 };
      const booked = getStancaBookedCount(scopedDb, m.id, name);
      const flagged = STAND[name]
        ? Object.keys(db.flags).filter((x) => x.startsWith(`${m.id}:${STAND[name][0]}`)).length
        : 0;
      gallery[name].Booked += booked;
      gallery[name].Available += Math.max(0, s.count - booked - flagged);
    })
  );

  const teams = db.teams
    .map((t) => ({
      name: t.name,
      Tickets: filteredBookings
        .filter((b) => {
          const m = db.matches.find((match) => match.id === b.matchId);
          return m?.homeId === t.id || m?.awayId === t.id;
        })
        .reduce((a, b) => a + b.seats.length, 0),
    }))
    .sort((a, b) => b.Tickets - a.Tickets);

  const timeSeries = series(filteredBookings, period);

  const chartSections = [
    ['Tickets by date', timeSeries, ['Tickets']],
    ['Revenue by date', timeSeries, ['Revenue']],
    ['Tickets by match', byMatch, ['Tickets']],
    ['Revenue by match', byMatch, ['Revenue']],
    ['Gallery occupancy', Object.values(gallery), ['Booked', 'Available']],
    ['Most popular teams', teams, ['Tickets']],
  ];

  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap gap-2">
        <input type="date" aria-label="From" className="inp" value={from} onChange={(e) => setFrom(e.target.value)} />
        <input type="date" aria-label="To" className="inp" value={to} onChange={(e) => setTo(e.target.value)} />
        <select className="inp" value={period} onChange={(e) => setPeriod(e.target.value)}>
          {['Daily', 'Weekly', 'Monthly'].map((p) => (
            <option key={p}>{p}</option>
          ))}
        </select>
        <button type="button" className="alt" onClick={() => csv(period + '-report', timeSeries)}>
          Export {period.toLowerCase()} CSV
        </button>
        <button type="button" className="alt" onClick={() => csv('match-report', byMatch)}>
          Export match CSV
        </button>
      </div>

      <p>
        Total: {filteredBookings.reduce((a, b) => a + b.seats.length, 0)} tickets,{' '}
        {money(timeSeries.reduce((a, x) => a + x.Revenue, 0))}
      </p>

      {chartSections.map(([title, data, keys]) => (
        <div key={title} className="card">
          <b>{title}</b>
          <Chart data={data} keys={keys} />
        </div>
      ))}
    </div>
  );
}
