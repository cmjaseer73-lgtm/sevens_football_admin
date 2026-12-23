/**
 * Aggregates booking ticket counts and revenue by Daily, Weekly, or Monthly intervals.
 *
 * @param {Array<object>} bookings - List of live bookings.
 * @param {'Daily' | 'Weekly' | 'Monthly'} period - Aggregation interval.
 * @returns {Array<{ name: string, Tickets: number, Revenue: number }>}
 */
export function series(bookings, period) {
  const buckets = {};
  [...bookings]
    .sort((a, b) => a.date.localeCompare(b.date))
    .forEach((b) => {
      const d = new Date(b.date + 'T00:00');
      if (period === 'Weekly') d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
      const key = period === 'Monthly' ? b.date.slice(0, 7) : d.toLocaleDateString('en-CA');
      buckets[key] ??= { name: key, Tickets: 0, Revenue: 0 };
      buckets[key].Tickets += b.seats.length;
      if (b.status !== 'Pending') buckets[key].Revenue += b.amount;
    });
  return Object.values(buckets);
}
