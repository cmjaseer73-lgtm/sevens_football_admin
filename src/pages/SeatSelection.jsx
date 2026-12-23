import { useEffect, useState } from 'react';
import { CheckCircle2, Minus, Plus, ShieldCheck, Ticket, Users, XCircle } from 'lucide-react';
import StadiumBowl from '../components/StadiumBowl';
import StancaTile from '../components/StancaTile';
import { money } from '../utils';

export default function SeatSelection({ matches, onContinue, sessionBookings = [], onCancelBooking }) {
  const [matchId, setMatchId] = useState(matches[0]?.id);
  const [selectedName, setSelectedName] = useState(null);
  const [quantity, setQuantity] = useState(1);

  const match = matches.find((m) => m.id === matchId) || matches[0];
  const stancas = match?.stancas || [];

  useEffect(() => {
    if (!match) return;
    const current = stancas.find((s) => s.name === selectedName);
    if (!current || current.available <= 0) {
      const firstOpen = stancas.find((s) => s.available > 0);
      setSelectedName(firstOpen?.name || null);
      setQuantity(1);
    } else if (quantity > current.available) {
      setQuantity(Math.max(1, current.available));
    }
  }, [match?.id, stancas, selectedName]);

  if (!match) return null;

  const selectedStanca = stancas.find((s) => s.name === selectedName) || null;
  const maxQty = selectedStanca ? selectedStanca.available : 0;
  const validQty = selectedStanca && maxQty > 0 ? Math.min(Math.max(1, quantity), maxQty) : 0;
  const totalAmount = selectedStanca ? validQty * selectedStanca.price : 0;

  const handleSelectStanca = (name) => {
    setSelectedName(name);
    const target = stancas.find((s) => s.name === name);
    if (target) {
      setQuantity((q) => Math.min(Math.max(1, q), Math.max(1, target.available)));
    }
  };

  const updateQty = (next) => {
    if (!selectedStanca || maxQty <= 0) return;
    const parsed = Number(next);
    if (Number.isNaN(parsed)) return;
    setQuantity(Math.min(maxQty, Math.max(1, Math.floor(parsed))));
  };

  return (
    <div className="min-h-screen bg-slate-900 p-3 text-white sm:p-5">
      <div className="mx-auto grid max-w-7xl gap-5 lg:grid-cols-3">
        {/* Left: Stadium Gallery Layout */}
        <section className="grid gap-4 lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold tracking-tight">Select Your Stanca</h1>
              <p className="text-xs text-slate-400">
                Choose a stadium section around the pitch and pick the number of tickets.
              </p>
            </div>
            <select
              aria-label="Select match"
              className="w-full rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-white sm:w-auto"
              value={match.id}
              onChange={(e) => {
                setMatchId(e.target.value);
                setSelectedName(null);
                setQuantity(1);
              }}
            >
              {matches.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.title}
                </option>
              ))}
            </select>
          </div>

          {/* Legend */}
          <div className="flex flex-wrap items-center gap-4 rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-2.5 text-xs">
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" /> Available
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-amber-400" /> Partially Booked
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-red-500" /> Full
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-yellow-400 ring-2 ring-yellow-400/40" /> Selected
            </span>
          </div>

          {/* Visual Stadium Bowl */}
          <StadiumBowl
            stancas={stancas}
            theme="dark"
            renderStanca={(s, { vertical }) => (
              <StancaTile
                key={s.name}
                stanca={s}
                isSelected={selectedStanca?.name === s.name}
                onSelect={handleSelectStanca}
                vertical={vertical}
              />
            )}
          />
        </section>

        {/* Right: Stanca Details & Ticket Quantity Selection */}
        <aside className="flex h-fit flex-col gap-4 lg:sticky lg:top-4">
          <div className="rounded-2xl bg-white p-5 text-slate-800 shadow-xl">
            <h2 className="flex items-center gap-2 text-lg font-bold">
              <Ticket className="text-blue-600" size={20} /> Booking Summary
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">{match.title}</p>

            {!selectedStanca ? (
              <div className="my-6 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-5 text-center text-sm text-slate-500">
                Select any available stanca from the stadium gallery to choose your ticket quantity.
              </div>
            ) : (
              <div className="mt-4 grid gap-4">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900">{selectedStanca.name}</span>
                    <span className="rounded bg-blue-100 px-2 py-0.5 text-xs font-semibold text-blue-700">
                      {selectedStanca.position}
                    </span>
                  </div>

                  <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                    <div className="rounded-lg bg-white p-2 shadow-sm">
                      <p className="text-[11px] text-slate-500">Total</p>
                      <p className="text-sm font-bold text-slate-800">{selectedStanca.total}</p>
                    </div>
                    <div className="rounded-lg bg-white p-2 shadow-sm">
                      <p className="text-[11px] text-slate-500">Booked</p>
                      <p className="text-sm font-bold text-amber-600">{selectedStanca.booked}</p>
                    </div>
                    <div className="rounded-lg bg-white p-2 shadow-sm">
                      <p className="text-[11px] text-slate-500">Available</p>
                      <p className="text-sm font-bold text-emerald-600">{selectedStanca.available}</p>
                    </div>
                  </div>
                </div>

                {/* Quantity Picker */}
                <div className="grid gap-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium text-slate-700">Number of Tickets</span>
                    <span className="text-xs text-slate-500">{money(selectedStanca.price)} each</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      aria-label="Decrease tickets"
                      disabled={validQty <= 1}
                      onClick={() => updateQty(validQty - 1)}
                      className="rounded-lg border border-slate-300 p-2.5 text-slate-700 hover:bg-slate-100 disabled:opacity-40"
                    >
                      <Minus size={16} />
                    </button>
                    <input
                      type="number"
                      min={1}
                      max={maxQty}
                      aria-label="Ticket quantity"
                      value={validQty}
                      onChange={(e) => updateQty(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 py-2 text-center text-base font-bold text-slate-900"
                    />
                    <button
                      type="button"
                      aria-label="Increase tickets"
                      disabled={validQty >= maxQty}
                      onClick={() => updateQty(validQty + 1)}
                      className="rounded-lg border border-slate-300 p-2.5 text-slate-700 hover:bg-slate-100 disabled:opacity-40"
                    >
                      <Plus size={16} />
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {[1, 2, 3, 5, 10].map((n) => (
                      <button
                        key={n}
                        type="button"
                        disabled={n > maxQty}
                        onClick={() => updateQty(n)}
                        className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                          validQty === n
                            ? 'border-blue-600 bg-blue-600 text-white'
                            : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 disabled:opacity-40'
                        }`}
                      >
                        {n} {n === 1 ? 'Ticket' : 'Tickets'}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Price Breakdown */}
                <div className="border-t border-slate-200 pt-3 text-sm">
                  <div className="flex justify-between text-slate-600">
                    <span>
                      {selectedStanca.name} × {validQty}
                    </span>
                    <span>{money(totalAmount)}</span>
                  </div>
                  <div className="mt-1.5 flex justify-between text-lg font-bold text-slate-900">
                    <span>Total</span>
                    <span>{money(totalAmount)}</span>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={!selectedStanca || validQty < 1 || validQty > maxQty}
                  onClick={() =>
                    onContinue({
                      matchId: match.id,
                      stanca: selectedStanca.name,
                      quantity: validQty,
                      unitPrice: selectedStanca.price,
                      total: totalAmount,
                    })
                  }
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3 font-bold text-white transition hover:bg-emerald-700 disabled:bg-slate-300"
                >
                  <ShieldCheck size={18} /> Continue to Booking
                </button>
              </div>
            )}
          </div>

          {/* Session Bookings for Easy Testing / Cancellation */}
          {sessionBookings.length > 0 && (
            <div className="rounded-2xl bg-slate-800 p-4 text-white shadow-lg">
              <h3 className="mb-2 flex items-center gap-1.5 text-sm font-bold">
                <Users size={15} className="text-emerald-400" /> Your Recent Bookings
              </h3>
              <div className="grid gap-2">
                {sessionBookings.map((b) => {
                  const isCancelled = b.status === 'Cancelled';
                  return (
                    <div
                      key={b.id}
                      className="flex items-center justify-between gap-2 rounded-xl border border-slate-700 bg-slate-900/70 p-2.5 text-xs"
                    >
                      <div>
                        <p className="font-semibold">
                          {b.id} • {b.stanca} ({b.quantity})
                        </p>
                        <p className="text-slate-400">
                          {money(b.amount)} •{' '}
                          <span className={isCancelled ? 'text-red-400' : 'text-emerald-400'}>{b.status}</span>
                        </p>
                      </div>
                      {!isCancelled && onCancelBooking ? (
                        <button
                          type="button"
                          onClick={() => onCancelBooking(b.id)}
                          className="rounded-lg border border-red-500/40 bg-red-500/10 px-2.5 py-1 text-[11px] font-medium text-red-300 hover:bg-red-500/20"
                        >
                          Cancel
                        </button>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                          {isCancelled ? <XCircle size={13} /> : <CheckCircle2 size={13} />}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
