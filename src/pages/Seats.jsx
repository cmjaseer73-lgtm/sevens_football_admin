import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  LayoutGrid,
  Layers,
  MapPin,
  Minus,
  Plus,
  TrendingUp,
  Users,
  XCircle,
} from 'lucide-react';
import Modal from '../components/Modal';
import StadiumBowl from '../components/StadiumBowl';
import StancaCard from '../components/StancaCard';
import StatCard from '../components/StatCard';
import { useStore } from '../hooks/useStore';
import { info, money, sections } from '../utils';
import {
  getDefaultPrice,
  getMatchStancas,
  getMaxBookedForStanca,
  getStancaBookings,
  inferPosition,
  serializeSections,
  STANCA_POSITIONS,
} from '../utils/stanca';

export default function Seats() {
  const { db, update, notify } = useStore();
  const [mid, setMid] = useState(db.matches[0]?.id);
  const [selectedName, setSelectedName] = useState(null);
  const [viewMode, setViewMode] = useState('stadium'); // 'stadium' | 'grid'
  const [modal, setModal] = useState(null); // { mode: 'add' | 'edit', originalName?: string }
  const [formName, setFormName] = useState('');
  const [formCapacity, setFormCapacity] = useState('200');
  const [formPosition, setFormPosition] = useState('North');
  const [customCap, setCustomCap] = useState('');

  const match = db.matches.find((x) => x.id === mid) || db.matches[0];
  const stadium = match ? info(db, match).stadium : null;
  const stancas = useMemo(() => getMatchStancas(db, match), [db, match]);

  useEffect(() => {
    if (!stancas.length) {
      setSelectedName(null);
      return;
    }
    if (!selectedName || !stancas.some((s) => s.name === selectedName)) {
      setSelectedName(stancas[0].name);
    }
  }, [stancas, selectedName]);

  const selected = stancas.find((s) => s.name === selectedName) || null;

  useEffect(() => {
    if (selected) setCustomCap(String(selected.total));
  }, [selected?.name, selected?.total]);

  if (!match || !stadium) {
    return <p className="card text-sm text-slate-600">Add a match and stadium to manage stanca seating.</p>;
  }

  const totalCapacity = stancas.reduce((sum, s) => sum + s.total, 0);
  const totalBooked = stancas.reduce((sum, s) => sum + s.booked, 0);
  const totalAvailable = Math.max(0, totalCapacity - totalBooked);
  const overallPct = totalCapacity > 0 ? Math.round((totalBooked / totalCapacity) * 100) : 0;

  const openAdd = () => {
    setFormName('');
    setFormCapacity('200');
    setFormPosition('North');
    setModal({ mode: 'add' });
  };

  const openEdit = (stanca) => {
    setFormName(stanca.name);
    setFormCapacity(String(stanca.total));
    setFormPosition(stanca.position);
    setModal({ mode: 'edit', originalName: stanca.name });
  };

  const saveStanca = (e) => {
    e.preventDefault();
    const cleanName = formName.trim();
    const cap = Number(formCapacity);

    if (!cleanName) return notify('Enter a stanca name', true);
    if (cleanName.includes(':') || cleanName.includes(',')) {
      return notify('Stanca name cannot contain ":" or ","', true);
    }
    if (!Number.isInteger(cap) || cap < 1) {
      return notify('Capacity must be a whole number of at least 1', true);
    }

    const currentList = sections(stadium);
    const duplicate = currentList.some(
      (s) => s.name.toLowerCase() === cleanName.toLowerCase() && (modal.mode === 'add' || s.name !== modal.originalName)
    );
    if (duplicate) return notify(`Stanca "${cleanName}" already exists in this stadium`, true);

    const stadiumMeta = { ...(db.stancaMeta?.[stadium.id] || {}) };
    let nextList;
    let nextMatches = db.matches;
    let nextBookings = db.bookings;

    if (modal.mode === 'add') {
      nextList = [...currentList, { name: cleanName, count: cap }];
      stadiumMeta[cleanName] = { position: formPosition };
      const defaultPrice = getDefaultPrice(cleanName, formPosition);
      nextMatches = db.matches.map((m) =>
        m.stadiumId === stadium.id
          ? { ...m, prices: { ...(m.prices || {}), [cleanName]: m.prices?.[cleanName] || defaultPrice } }
          : m
      );
    } else {
      const oldName = modal.originalName;
      const maxBooked = getMaxBookedForStanca(db, stadium.id, oldName);
      if (cap < maxBooked) {
        return notify(`Capacity cannot be lower than existing booked seats (${maxBooked})`, true);
      }
      nextList = currentList.map((s) => (s.name === oldName ? { name: cleanName, count: cap } : s));
      if (oldName !== cleanName) {
        delete stadiumMeta[oldName];
      }
      stadiumMeta[cleanName] = { position: formPosition };

      if (oldName !== cleanName) {
        const stadiumMatchIds = new Set(db.matches.filter((m) => m.stadiumId === stadium.id).map((m) => m.id));
        nextMatches = db.matches.map((m) => {
          if (m.stadiumId !== stadium.id) return m;
          const prices = { ...(m.prices || {}) };
          prices[cleanName] = prices[oldName] || getDefaultPrice(cleanName, formPosition);
          delete prices[oldName];
          return { ...m, prices };
        });
        nextBookings = db.bookings.map((b) =>
          stadiumMatchIds.has(b.matchId) && b.stanca === oldName
            ? { ...b, stanca: cleanName, seats: Array(b.quantity || b.seats?.length || 1).fill(cleanName) }
            : b
        );
      }
    }

    update(
      {
        stadiums: db.stadiums.map((x) => (x.id === stadium.id ? { ...x, sections: serializeSections(nextList) } : x)),
        stancaMeta: { ...(db.stancaMeta || {}), [stadium.id]: stadiumMeta },
        matches: nextMatches,
        bookings: nextBookings,
      },
      modal.mode === 'add' ? `Added stanca ${cleanName} (${cap} seats)` : `Updated stanca ${cleanName} (${cap} seats)`
    );
    setSelectedName(cleanName);
    setModal(null);
  };

  const deleteStanca = (stanca) => {
    const currentList = sections(stadium);
    if (currentList.length <= 1) {
      return notify('Stadium must keep at least one stanca', true);
    }
    const maxBooked = getMaxBookedForStanca(db, stadium.id, stanca.name);
    if (maxBooked > 0) {
      return notify(`Cannot delete ${stanca.name}: ${maxBooked} seats are currently booked`, true);
    }
    if (!confirm(`Delete stanca "${stanca.name}" from ${stadium.name}?`)) return;

    const nextList = currentList.filter((s) => s.name !== stanca.name);
    const stadiumMeta = { ...(db.stancaMeta?.[stadium.id] || {}) };
    delete stadiumMeta[stanca.name];

    update(
      {
        stadiums: db.stadiums.map((x) => (x.id === stadium.id ? { ...x, sections: serializeSections(nextList) } : x)),
        stancaMeta: { ...(db.stancaMeta || {}), [stadium.id]: stadiumMeta },
      },
      `Deleted stanca ${stanca.name}`
    );
  };

  const adjustCapacity = (stanca, nextCap) => {
    const cap = Number(nextCap);
    if (!Number.isInteger(cap) || cap < 1) {
      return notify('Capacity must be at least 1 seat', true);
    }
    const maxBooked = getMaxBookedForStanca(db, stadium.id, stanca.name);
    if (cap < maxBooked) {
      return notify(`Cannot reduce capacity below booked seats (${maxBooked})`, true);
    }
    if (cap === stanca.total) return;

    const nextList = sections(stadium).map((s) => (s.name === stanca.name ? { ...s, count: cap } : s));
    update(
      {
        stadiums: db.stadiums.map((x) => (x.id === stadium.id ? { ...x, sections: serializeSections(nextList) } : x)),
      },
      `${stanca.name} capacity set to ${cap}`
    );
  };

  const cancelBooking = (booking) => {
    if (!confirm(`Cancel booking ${booking.id} and restore seat capacity?`)) return;
    update(
      {
        bookings: db.bookings.map((b) => (b.id === booking.id ? { ...b, status: 'Cancelled' } : b)),
      },
      `Booking ${booking.id} cancelled — capacity restored`
    );
  };

  const selectedBookings = selected ? getStancaBookings(db, match.id, selected.name) : [];

  return (
    <div className="grid gap-4">
      {/* Header Controls */}
      <div className="card flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold text-slate-800">Stanca Seating Control</h1>
          <p className="text-xs text-slate-500">
            Manage stadium stancas, total seat capacities, and live booking availability for {stadium.name}.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Select match"
            className="inp"
            value={match.id}
            onChange={(e) => setMid(e.target.value)}
          >
            {db.matches.map((x) => (
              <option key={x.id} value={x.id}>
                {info(db, x).title} — {x.date} ({x.status})
              </option>
            ))}
          </select>
          <div className="inline-flex rounded-lg border border-slate-300 bg-white p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('stadium')}
              className={`flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium transition ${
                viewMode === 'stadium' ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <MapPin size={13} /> Stadium View
            </button>
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium transition ${
                viewMode === 'grid' ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <LayoutGrid size={13} /> Grid View
            </button>
          </div>
          <button type="button" className="btn flex items-center gap-1.5" onClick={openAdd}>
            <Plus size={16} /> Add Stanca
          </button>
        </div>
      </div>

      {/* Stadium Capacity Overview */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Total Stancas" value={stancas.length} accentClass="border-l-blue-600" />
        <StatCard label="Total Seat Capacity" value={totalCapacity.toLocaleString()} accentClass="border-l-slate-600" />
        <StatCard
          label="Currently Booked"
          value={
            <>
              {totalBooked.toLocaleString()} <span className="text-xs font-normal text-slate-500">({overallPct}%)</span>
            </>
          }
          accentClass="border-l-amber-500"
        />
        <StatCard
          label="Available Seats"
          value={totalAvailable.toLocaleString()}
          accentClass="border-l-emerald-500"
          valueClass="text-emerald-600"
        />
      </div>

      {/* Main Workspace */}
      {viewMode === 'stadium' ? (
        <div className="grid items-start gap-4 xl:grid-cols-12">
          <div className="xl:col-span-8">
            <StadiumBowl
              stancas={stancas}
              theme="light"
              renderStanca={(stanca) => (
                <StancaCard
                  key={stanca.name}
                  stanca={stanca}
                  compact
                  isSelected={selected?.name === stanca.name}
                  onSelect={() => setSelectedName(stanca.name)}
                  onEdit={() => openEdit(stanca)}
                  onDelete={() => deleteStanca(stanca)}
                />
              )}
            />
          </div>

          {selected && (
            <div className="grid gap-4 xl:sticky xl:top-4 xl:col-span-4">
              <div className="card grid gap-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2">
                    <Layers className="text-blue-600" size={18} />
                    <div>
                      <h3 className="font-bold text-slate-800">{selected.name}</h3>
                      <p className="text-xs text-slate-500">
                        {selected.position} Gallery • {money(selected.price)} / ticket
                      </p>
                    </div>
                  </div>
                  <button type="button" className="alt text-xs" onClick={() => openEdit(selected)}>
                    Edit
                  </button>
                </div>

                {/* Booked vs Available Visual Distinction */}
                <div className="grid gap-2">
                  <div className="grid grid-cols-3 gap-2 rounded-lg bg-slate-50 p-2 text-center text-xs">
                    <div>
                      <p className="text-slate-500">Total</p>
                      <p className="text-sm font-bold text-slate-800">{selected.total}</p>
                    </div>
                    <div>
                      <p className="text-slate-500">Booked</p>
                      <p className="text-sm font-bold text-blue-600">{selected.booked}</p>
                    </div>
                    <div>
                      <p className="text-slate-500">Available</p>
                      <p className="text-sm font-bold text-emerald-600">{selected.available}</p>
                    </div>
                  </div>
                  <div className="flex h-3 w-full overflow-hidden rounded-full bg-emerald-500">
                    <div
                      className="bg-blue-600 transition-all duration-300"
                      style={{ width: `${selected.pct}%` }}
                      title={`Booked: ${selected.booked}`}
                    />
                  </div>
                  <div className="flex justify-between text-[11px] text-slate-500">
                    <span>{selected.pct}% booked</span>
                    <span>{100 - selected.pct}% available</span>
                  </div>
                </div>

                {/* Seat Capacity Adjustment Controls */}
                <div className="rounded-xl border border-slate-200 bg-gradient-to-b from-slate-50 to-white p-3.5 shadow-sm">
                  <p className="mb-2.5 text-xs font-semibold uppercase tracking-wide text-slate-600">
                    Adjust Seat Capacity
                  </p>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      className="alt flex items-center gap-0.5 px-2 py-1 text-xs"
                      onClick={() => adjustCapacity(selected, selected.total - 50)}
                    >
                      <Minus size={12} /> 50
                    </button>
                    <button
                      type="button"
                      className="alt flex items-center gap-0.5 px-2 py-1 text-xs"
                      onClick={() => adjustCapacity(selected, selected.total - 10)}
                    >
                      <Minus size={12} /> 10
                    </button>
                    <button
                      type="button"
                      className="alt flex items-center gap-0.5 px-2 py-1 text-xs"
                      onClick={() => adjustCapacity(selected, selected.total - 1)}
                    >
                      <Minus size={12} /> 1
                    </button>
                    <input
                      type="number"
                      min={Math.max(1, getMaxBookedForStanca(db, stadium.id, selected.name))}
                      aria-label="Custom capacity"
                      className="inp w-20 text-center text-sm font-semibold"
                      value={customCap}
                      onChange={(e) => setCustomCap(e.target.value)}
                    />
                    <button
                      type="button"
                      className="btn px-2.5 py-1 text-xs"
                      onClick={() => adjustCapacity(selected, Number(customCap))}
                    >
                      Apply
                    </button>
                    <button
                      type="button"
                      className="alt flex items-center gap-0.5 px-2 py-1 text-xs"
                      onClick={() => adjustCapacity(selected, selected.total + 1)}
                    >
                      <Plus size={12} /> 1
                    </button>
                    <button
                      type="button"
                      className="alt flex items-center gap-0.5 px-2 py-1 text-xs"
                      onClick={() => adjustCapacity(selected, selected.total + 10)}
                    >
                      <Plus size={12} /> 10
                    </button>
                    <button
                      type="button"
                      className="alt flex items-center gap-0.5 px-2 py-1 text-xs"
                      onClick={() => adjustCapacity(selected, selected.total + 50)}
                    >
                      <Plus size={12} /> 50
                    </button>
                  </div>
                  <p className="mt-2 text-[11px] text-slate-500">
                    Min allowed: <b>{Math.max(1, getMaxBookedForStanca(db, stadium.id, selected.name))}</b> seats
                  </p>
                </div>
              </div>

              {/* Booking Activity Monitor for Selected Stanca */}
              <div className="card flex flex-col gap-3">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <h3 className="flex items-center gap-1.5 text-sm font-bold text-slate-800">
                    <TrendingUp size={15} className="text-emerald-600" /> Booking Activity
                  </h3>
                  <span className="text-xs text-slate-500">{selectedBookings.length} records</span>
                </div>

                {selectedBookings.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-5 text-center text-xs text-slate-500">
                    <Users size={22} className="mb-1 text-slate-300" />
                    No bookings for {selected.name} yet.
                  </div>
                ) : (
                  <div className="max-h-56 divide-y divide-slate-100 overflow-auto pr-1">
                    {selectedBookings.map((b) => {
                      const customer = db.customers.find((c) => c.id === b.customerId);
                      const qty = b.stanca ? Number(b.quantity || b.seats?.length || 0) : b.seats?.length || 0;
                      const isCancelled = b.status === 'Cancelled';
                      return (
                        <div key={b.id} className="flex items-center justify-between gap-2 py-2 text-xs">
                          <div>
                            <p className="font-semibold text-slate-800">
                              {b.id} • {qty} {qty === 1 ? 'ticket' : 'tickets'}
                            </p>
                            <p className="text-slate-500">
                              {customer?.name || 'Guest'} • {money(b.amount)}
                            </p>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <span
                              className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-medium ${
                                isCancelled ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'
                              }`}
                            >
                              {isCancelled ? <XCircle size={12} /> : <CheckCircle2 size={12} />}
                              {b.status}
                            </span>
                            {!isCancelled && (
                              <button
                                type="button"
                                className="alt px-2 py-0.5 text-[11px] text-red-600 hover:bg-red-50"
                                onClick={() => cancelBooking(b)}
                              >
                                Cancel
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {stancas.map((stanca) => (
              <StancaCard
                key={stanca.name}
                stanca={stanca}
                isSelected={selected?.name === stanca.name}
                onSelect={() => setSelectedName(stanca.name)}
                onEdit={() => openEdit(stanca)}
                onDelete={() => deleteStanca(stanca)}
              />
            ))}
          </div>

          {selected && (
            <div className="grid gap-4 lg:grid-cols-3">
              <div className="card grid gap-4 lg:col-span-2">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2">
                    <Layers className="text-blue-600" size={18} />
                    <div>
                      <h3 className="font-bold text-slate-800">{selected.name} — Capacity & Control</h3>
                      <p className="text-xs text-slate-500">
                        Position: {selected.position} • Ticket Price: {money(selected.price)}
                      </p>
                    </div>
                  </div>
                  <button type="button" className="alt text-xs" onClick={() => openEdit(selected)}>
                    Edit Stanca
                  </button>
                </div>

                <div className="grid gap-2">
                  <div className="flex flex-wrap justify-between text-sm">
                    <span className="flex items-center gap-1.5 text-slate-700">
                      <span className="h-3 w-3 rounded-sm bg-blue-600" />
                      Booked: <b>{selected.booked}</b> ({selected.pct}%)
                    </span>
                    <span className="flex items-center gap-1.5 text-slate-700">
                      <span className="h-3 w-3 rounded-sm bg-emerald-500" />
                      Available: <b>{selected.available}</b> ({100 - selected.pct}%)
                    </span>
                    <span className="text-slate-500">
                      Total Capacity: <b>{selected.total}</b>
                    </span>
                  </div>
                  <div className="flex h-4 w-full overflow-hidden rounded-lg bg-emerald-500">
                    <div
                      className="bg-blue-600 transition-all duration-300"
                      style={{ width: `${selected.pct}%` }}
                      title={`Booked: ${selected.booked}`}
                    />
                  </div>
                </div>

                <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-600">
                    Adjust Total Seat Capacity
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      className="alt flex items-center gap-1"
                      onClick={() => adjustCapacity(selected, selected.total - 10)}
                    >
                      <Minus size={14} /> 10
                    </button>
                    <button
                      type="button"
                      className="alt flex items-center gap-1"
                      onClick={() => adjustCapacity(selected, selected.total - 1)}
                    >
                      <Minus size={14} /> 1
                    </button>
                    <input
                      type="number"
                      min={Math.max(1, getMaxBookedForStanca(db, stadium.id, selected.name))}
                      aria-label="Custom capacity"
                      className="inp w-28 text-center font-semibold"
                      value={customCap}
                      onChange={(e) => setCustomCap(e.target.value)}
                    />
                    <button
                      type="button"
                      className="btn"
                      onClick={() => adjustCapacity(selected, Number(customCap))}
                    >
                      Apply
                    </button>
                    <button
                      type="button"
                      className="alt flex items-center gap-1"
                      onClick={() => adjustCapacity(selected, selected.total + 1)}
                    >
                      <Plus size={14} /> 1
                    </button>
                    <button
                      type="button"
                      className="alt flex items-center gap-1"
                      onClick={() => adjustCapacity(selected, selected.total + 10)}
                    >
                      <Plus size={14} /> 10
                    </button>
                  </div>
                  <p className="mt-2 text-xs text-slate-500">
                    Minimum allowed capacity across matches at {stadium.name}:{' '}
                    <b>{Math.max(1, getMaxBookedForStanca(db, stadium.id, selected.name))}</b> seats.
                  </p>
                </div>
              </div>

              <div className="card flex flex-col gap-3">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <h3 className="flex items-center gap-1.5 font-bold text-slate-800">
                    <TrendingUp size={16} className="text-emerald-600" /> Booking Activity
                  </h3>
                  <span className="text-xs text-slate-500">{selectedBookings.length} records</span>
                </div>

                {selectedBookings.length === 0 ? (
                  <div className="flex flex-1 flex-col items-center justify-center py-6 text-center text-xs text-slate-500">
                    <Users size={24} className="mb-1 text-slate-300" />
                    No bookings recorded for {selected.name} in this match yet.
                  </div>
                ) : (
                  <div className="max-h-64 divide-y divide-slate-100 overflow-auto pr-1">
                    {selectedBookings.map((b) => {
                      const customer = db.customers.find((c) => c.id === b.customerId);
                      const qty = b.stanca ? Number(b.quantity || b.seats?.length || 0) : b.seats?.length || 0;
                      const isCancelled = b.status === 'Cancelled';
                      return (
                        <div key={b.id} className="flex items-center justify-between gap-2 py-2 text-xs">
                          <div>
                            <p className="font-semibold text-slate-800">
                              {b.id} • {qty} {qty === 1 ? 'ticket' : 'tickets'}
                            </p>
                            <p className="text-slate-500">
                              {customer?.name || 'Guest'} • {money(b.amount)} • {b.date}
                            </p>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <span
                              className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-medium ${
                                isCancelled ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'
                              }`}
                            >
                              {isCancelled ? <XCircle size={12} /> : <CheckCircle2 size={12} />}
                              {b.status}
                            </span>
                            {!isCancelled && (
                              <button
                                type="button"
                                className="alt px-2 py-0.5 text-[11px] text-red-600 hover:bg-red-50"
                                onClick={() => cancelBooking(b)}
                              >
                                Cancel
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}
        </>
      )}

      {/* Add / Edit Stanca Modal */}
      {modal && (
        <Modal
          title={modal.mode === 'add' ? 'Add New Stanca' : `Edit ${modal.originalName}`}
          onClose={() => setModal(null)}
        >
          <form onSubmit={saveStanca} className="grid gap-3">
            <label className="grid gap-1 text-sm">
              <span className="font-medium text-slate-700">Stanca Name</span>
              <input
                className="inp"
                placeholder="e.g., Stanca A, VIP Stanca, East Gallery"
                value={formName}
                onChange={(e) => {
                  const val = e.target.value;
                  setFormName(val);
                  if (modal.mode === 'add') {
                    const inferred = inferPosition(val);
                    if (inferred) setFormPosition(inferred);
                  }
                }}
                required
              />
            </label>
            <label className="grid gap-1 text-sm">
              <span className="font-medium text-slate-700">Total Seat Capacity</span>
              <input
                className="inp"
                type="number"
                min="1"
                placeholder="e.g., 500"
                value={formCapacity}
                onChange={(e) => setFormCapacity(e.target.value)}
                required
              />
            </label>
            <label className="grid gap-1 text-sm">
              <span className="font-medium text-slate-700">Stadium Position</span>
              <select
                className="inp"
                value={formPosition}
                onChange={(e) => setFormPosition(e.target.value)}
              >
                {STANCA_POSITIONS.map((pos) => (
                  <option key={pos} value={pos}>
                    {pos}
                  </option>
                ))}
              </select>
            </label>
            <div className="mt-1 flex justify-end gap-2">
              <button type="button" className="alt" onClick={() => setModal(null)}>
                Cancel
              </button>
              <button type="submit" className="btn">
                {modal.mode === 'add' ? 'Create Stanca' : 'Save Changes'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
