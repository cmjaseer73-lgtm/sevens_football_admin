import { useRef, useState } from 'react';
import SeatSelection from './SeatSelection';
import Modal from '../components/Modal';
import { useStore } from '../hooks/useStore';
import { info, money } from '../utils';
import { getMatchStancas } from '../utils/stanca';

export default function Book() {
  const { db, update, notify } = useStore();
  const [order, setOrder] = useState(null);
  const [sessionIds, setSessionIds] = useState([]);
  const submittingRef = useRef(false);

  const matches = db.matches
    .filter((m) => m.status === 'Upcoming')
    .map((m) => ({
      id: m.id,
      title: `${info(db, m).title}, ${m.date} ${m.time}`,
      stancas: getMatchStancas(db, m),
    }));

  const submit = (e) => {
    e.preventDefault();
    if (!order || submittingRef.current) return;
    submittingRef.current = true;

    try {
      const f = Object.fromEntries(new FormData(e.target));
      const m = matches.find((x) => x.id === order.matchId);
      const stanca = m?.stancas.find((s) => s.name === order.stanca);

      if (!m || !stanca || stanca.available <= 0 || order.quantity < 1 || order.quantity > stanca.available) {
        setOrder(null);
        return notify('Selected stanca no longer has enough available seats', true);
      }

      let c = db.customers.find((cust) => cust.phone === f.phone);
      if (c?.status === 'Blocked') {
        return notify('This account cannot book. Please contact the organiser.', true);
      }

      const isNew = !c;
      const now = new Date().toLocaleDateString('en-CA');
      const id = 'BK' + Date.now().toString(36).toUpperCase();
      if (isNew) {
        c = { ...f, id: 'C' + Date.now().toString(36), registered: now, status: 'Active' };
      }

      const newBooking = {
        id,
        customerId: c.id,
        matchId: m.id,
        stanca: stanca.name,
        quantity: order.quantity,
        seats: Array(order.quantity).fill(stanca.name),
        amount: order.quantity * stanca.price,
        date: now,
        status: 'Confirmed',
      };

      update(
        {
          customers: isNew ? [...db.customers, c] : db.customers,
          bookings: [...db.bookings, newBooking],
        },
        `Booking ${id} confirmed (${order.quantity} in ${stanca.name})`
      );
      setSessionIds((prev) => [id, ...prev]);
      setOrder(null);
    } finally {
      submittingRef.current = false;
    }
  };

  const cancelSessionBooking = (bookingId) => {
    const target = db.bookings.find((b) => b.id === bookingId);
    if (!target || target.status === 'Cancelled') return;
    if (!confirm(`Cancel booking ${bookingId} and restore ${target.quantity || target.seats?.length || 0} seats?`)) return;

    update(
      {
        bookings: db.bookings.map((b) => (b.id === bookingId ? { ...b, status: 'Cancelled' } : b)),
      },
      `Booking ${bookingId} cancelled — seats restored`
    );
  };

  if (!matches.length) {
    return <p className="p-6">No upcoming matches are open for booking.</p>;
  }

  const sessionBookings = sessionIds
    .map((id) => db.bookings.find((b) => b.id === id))
    .filter(Boolean);

  return (
    <>
      <SeatSelection
        matches={matches}
        onContinue={setOrder}
        sessionBookings={sessionBookings}
        onCancelBooking={cancelSessionBooking}
      />
      {order && (
        <Modal
          title={`${order.stanca} • ${order.quantity} ${order.quantity === 1 ? 'ticket' : 'tickets'} (${money(order.total)})`}
          onClose={() => setOrder(null)}
        >
          <form onSubmit={submit} className="grid gap-3">
            <p className="rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600">
              Stanca: <b>{order.stanca}</b> • Quantity: <b>{order.quantity}</b> • Total: <b>{money(order.total)}</b>
            </p>
            <input className="inp" name="name" placeholder="Name" required />
            <input className="inp" name="phone" type="tel" pattern="[0-9]{10}" placeholder="10-digit phone" required />
            <input className="inp" name="email" type="email" placeholder="Email" required />
            <button type="submit" className="btn py-2.5">
              Confirm Booking
            </button>
          </form>
        </Modal>
      )}
    </>
  );
}
