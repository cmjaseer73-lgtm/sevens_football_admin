import { useState } from 'react';
import Modal from '../components/Modal';
import CustomersTable from '../components/tables/CustomersTable';
import { useStore } from '../hooks/useStore';
import { info } from '../utils';

const getMatch = (db, b) => db.matches.find((m) => m.id === b.matchId);

/**
 * Customers management page: inspect customer profiles, booking history, and block/unblock accounts.
 */
export default function Customers() {
  const { db, update } = useStore();
  const [selectedId, setSelectedId] = useState();

  const customerBookings = (c) => db.bookings.filter((b) => b.customerId === c.id);
  const customer = db.customers.find((x) => x.id === selectedId);

  const toggleStatus = (target) => {
    const status = target.status === 'Active' ? 'Blocked' : 'Active';
    if (confirm(`Set ${target.name} to ${status}?`)) {
      update(
        { customers: db.customers.map((x) => (x.id === target.id ? { ...x, status } : x)) },
        `${target.name} is now ${status}`
      );
    }
  };

  return (
    <>
      <CustomersTable
        rows={[...db.customers]}
        bookings={db.bookings}
        actions={(c) => (
          <>
            <button type="button" className="alt" onClick={() => setSelectedId(c.id)}>
              Profile
            </button>
            <button type="button" className="alt" onClick={() => toggleStatus(c)}>
              {c.status === 'Active' ? 'Block' : 'Unblock'}
            </button>
          </>
        )}
      />

      {customer && (
        <Modal title={customer.name} onClose={() => setSelectedId()}>
          <p>
            {customer.email}, {customer.phone}
          </p>
          {customerBookings(customer).map((b) => (
            <p key={b.id} className="border-t py-1 text-sm">
              {b.id}: {info(db, getMatch(db, b)).title}, {b.seats.length} tickets, {b.status}
            </p>
          ))}
        </Modal>
      )}
    </>
  );
}
