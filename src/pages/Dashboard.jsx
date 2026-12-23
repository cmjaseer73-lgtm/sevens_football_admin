import { useState } from 'react';
import Chart from '../components/Chart';
import StatCard from '../components/StatCard';
import { useStore } from '../hooks/useStore';
import { info, live, money } from '../utils';
import { series } from '../utils/reports';

function SummaryList({ title, items }) {
  return (
    <div className="card">
      <b>{title}</b>
      {items.map((text, index) => (
        <p key={index} className="border-t py-2 text-sm">
          {text}
        </p>
      ))}
    </div>
  );
}

/**
 * Admin overview dashboard displaying KPI cards, sales chart, and recent activity lists.
 */
export default function Dashboard() {
  const { db } = useStore();
  const [period, setPeriod] = useState('Weekly');

  const allMatches = db.matches.map((m) => ({ ...m, ...info(db, m) }));
  const sum = (key) => allMatches.reduce((acc, m) => acc + m[key], 0);
  const countStatus = (status) => allMatches.filter((m) => m.status === status).length;

  const stats = [
    ['Total matches', allMatches.length],
    ['Upcoming', countStatus('Upcoming')],
    ['Live now', countStatus('Live')],
    ['Tickets sold', sum('booked')],
    ['Tickets available', allMatches.filter((m) => ['Upcoming', 'Live'].includes(m.status)).reduce((a, m) => a + m.available, 0)],
    ['Bookings', db.bookings.length],
    ['Customers', db.customers.length],
    ['Revenue', money(sum('revenue'))],
  ];

  return (
    <div className="grid gap-3">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map(([label, value]) => (
          <StatCard key={label} label={label} value={value} />
        ))}
      </div>

      <div className="card">
        <div className="flex justify-between">
          <b>Ticket sales</b>
          <select className="inp" value={period} onChange={(e) => setPeriod(e.target.value)}>
            <option>Weekly</option>
            <option>Monthly</option>
          </select>
        </div>
        <Chart data={series(live(db), period)} keys={['Tickets']} />
      </div>

      <div className="grid gap-3 lg:grid-cols-2">
        <SummaryList
          title="Recent bookings"
          items={[...db.bookings]
            .sort((a, b) => b.date.localeCompare(a.date))
            .slice(0, 5)
            .map((b) => `${b.id}, ${db.customers.find((c) => c.id === b.customerId)?.name}, ${money(b.amount)}, ${b.status}`)}
        />
        <SummaryList
          title="Upcoming matches"
          items={allMatches
            .filter((m) => m.status === 'Upcoming')
            .sort((a, b) => a.date.localeCompare(b.date))
            .map((m) => `${m.title}, ${m.date} ${m.time}`)}
        />
        <SummaryList
          title="Most popular matches"
          items={[...allMatches]
            .sort((a, b) => b.booked - a.booked)
            .slice(0, 3)
            .map((m) => `${m.title}: ${m.booked} tickets`)}
        />
        <SummaryList title="Recent admin activity" items={db.logs.slice(0, 5).map((l) => l.text)} />
      </div>
    </div>
  );
}
