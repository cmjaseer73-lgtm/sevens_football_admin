import DataTable from '../DataTable';
import { info, money } from '../../utils';

const getCustomer = (db, b) => db.customers.find((c) => c.id === b.customerId);
const getMatch = (db, b) => db.matches.find((m) => m.id === b.matchId);

/**
 * Reusable table for displaying bookings with status filtering and custom row actions.
 *
 * @param {object} props
 * @param {Array<object>} props.rows - Booking records.
 * @param {object} props.db - Store database snapshot used for customer/match lookups.
 * @param {(booking: object) => React.ReactNode} [props.actions] - Optional row action buttons.
 */
export default function BookingsTable({ rows, db, actions }) {
  const cols = [
    ['ID', (b) => b.id],
    ['Customer', (b) => getCustomer(db, b)?.name],
    ['Phone', (b) => getCustomer(db, b)?.phone],
    ['Match', (b) => info(db, getMatch(db, b)).title],
    ['Stadium', (b) => info(db, getMatch(db, b)).stadium?.name],
    ['Seats', (b) => b.seats.join(', ')],
    ['Tickets', (b) => b.seats.length],
    ['Amount', (b) => b.amount, (b) => money(b.amount)],
    ['Date', (b) => b.date],
    ['Status', (b) => b.status],
  ];

  return <DataTable rows={rows} cols={cols} filter={(b) => b.status} actions={actions} />;
}
