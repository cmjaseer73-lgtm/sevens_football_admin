import { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import Modal from '../components/Modal';
import BookingsTable from '../components/tables/BookingsTable';
import { useStore } from '../hooks/useStore';
import { info, live, money } from '../utils';

const getCustomer = (db, b) => db.customers.find((c) => c.id === b.customerId);
const getMatch = (db, b) => db.matches.find((m) => m.id === b.matchId);

/**
 * Bookings management page: filter by match, inspect QR tickets, and update booking statuses.
 */
export default function Bookings() {
  const { db, update, notify } = useStore();
  const [selectedId, setSelectedId] = useState();
  const [matchId, setMatchId] = useState('');

  const booking = db.bookings.find((x) => x.id === selectedId);

  const changeStatus = (target, status) => {
    const clash =
      target.status === 'Cancelled' &&
      target.seats.some(
        (s) =>
          db.flags[`${target.matchId}:${s}`] ||
          live(db).some((o) => o.matchId === target.matchId && o.seats.includes(s))
      );
    if (clash) return notify('Those seats have since been taken', true);
    if (status === 'Cancelled' && !confirm(`Cancel booking ${target.id}?`)) return;
    update(
      { bookings: db.bookings.map((x) => (x.id === target.id ? { ...x, status } : x)) },
      `Booking ${target.id} marked ${status}`
    );
  };

  return (
    <>
      <select className="inp mb-3" value={matchId} onChange={(e) => setMatchId(e.target.value)}>
        <option value="">All matches</option>
        {db.matches.map((m) => (
          <option key={m.id} value={m.id}>
            {info(db, m).title}
          </option>
        ))}
      </select>

      <BookingsTable
        rows={db.bookings.filter((b) => !matchId || b.matchId === matchId)}
        db={db}
        actions={(b) => (
          <button type="button" className="alt" onClick={() => setSelectedId(b.id)}>
            View
          </button>
        )}
      />

      {booking && (
        <Modal title={`Booking ${booking.id}`} onClose={() => setSelectedId()}>
          <p>
            {getCustomer(db, booking)?.name}, {info(db, getMatch(db, booking)).title}, {money(booking.amount)}
          </p>
          <p className="mb-2">
            Status: <b>{booking.status}</b>
          </p>
          <div className="mb-3 flex flex-wrap gap-2">
            {[
              ['Verify', 'Confirmed'],
              ['Check in', 'Used'],
              ['Mark pending', 'Pending'],
              ['Cancel booking', 'Cancelled'],
            ]
              .filter(([, s]) => s !== booking.status && (s !== 'Used' || booking.status === 'Confirmed'))
              .map(([label, status]) => (
                <button key={status} type="button" className="alt" onClick={() => changeStatus(booking, status)}>
                  {label}
                </button>
              ))}
          </div>
          {booking.status !== 'Cancelled' && (
            <div className="grid grid-cols-2 gap-3">
              {booking.seats.map((s, idx) => (
                <div key={`${s}-${idx}`} className="text-center text-sm">
                  <QRCodeSVG value={`SEVENS|${booking.id}|${booking.matchId}|${s}`} className="mx-auto" />
                  {s}
                </div>
              ))}
            </div>
          )}
        </Modal>
      )}
    </>
  );
}
