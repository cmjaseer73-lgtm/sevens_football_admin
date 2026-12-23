import DataTable from '../DataTable';

/**
 * Reusable table for displaying customers with status filtering and custom row actions.
 *
 * @param {object} props
 * @param {Array<object>} props.rows - Customer records.
 * @param {Array<object>} props.bookings - Bookings list used to compute per-customer booking and ticket counts.
 * @param {(customer: object) => React.ReactNode} [props.actions] - Optional row action buttons.
 */
export default function CustomersTable({ rows, bookings, actions }) {
  const customerBookings = (c) => bookings.filter((b) => b.customerId === c.id);

  const cols = [
    ['ID', (c) => c.id],
    ['Name', (c) => c.name],
    ['Email', (c) => c.email],
    ['Phone', (c) => c.phone],
    ['Registered', (c) => c.registered],
    ['Bookings', (c) => customerBookings(c).length],
    [
      'Tickets',
      (c) =>
        customerBookings(c)
          .filter((b) => b.status !== 'Cancelled')
          .reduce((a, b) => a + b.seats.length, 0),
    ],
    ['Status', (c) => c.status],
  ];

  return <DataTable rows={rows} cols={cols} filter={(c) => c.status} actions={actions} />;
}
