import { info, live, sections, STAND } from './index';

const PREFIX_TO_STAND = Object.fromEntries(
  Object.entries(STAND).map(([name, [prefix]]) => [prefix, name])
);

export const STANCA_POSITIONS = ['North', 'South', 'East', 'West', 'VIP'];

export function inferPosition(name = '') {
  const lower = name.toLowerCase();
  if (lower.includes('vip')) return 'VIP';
  if (lower.includes('north')) return 'North';
  if (lower.includes('south')) return 'South';
  if (lower.includes('east')) return 'East';
  if (lower.includes('west')) return 'West';
  return null;
}

export function getStancaPosition(db, stadiumId, name, index = 0) {
  const saved = db.stancaMeta?.[stadiumId]?.[name]?.position;
  if (saved && STANCA_POSITIONS.includes(saved)) return saved;
  return inferPosition(name) || STANCA_POSITIONS[index % 4];
}

export function getDefaultPrice(name = '', position = '') {
  if (STAND[name]?.[3]) return STAND[name][3];
  if (position === 'VIP' || name.toLowerCase().includes('vip')) return 300;
  if (position === 'North' || position === 'South') return 120;
  return 100;
}

export function getStancaBookedCount(db, matchId, stancaName) {
  return live(db)
    .filter((b) => b.matchId === matchId)
    .reduce((sum, b) => {
      if (b.stanca) {
        return b.stanca === stancaName ? sum + Number(b.quantity || b.seats?.length || 0) : sum;
      }
      const matchedSeats = (b.seats || []).filter((seatId) => PREFIX_TO_STAND[seatId?.[0]] === stancaName).length;
      return sum + matchedSeats;
    }, 0);
}

export function getMaxBookedForStanca(db, stadiumId, stancaName) {
  const stadiumMatches = db.matches.filter((m) => m.stadiumId === stadiumId);
  return stadiumMatches.reduce((max, m) => Math.max(max, getStancaBookedCount(db, m.id, stancaName)), 0);
}

export function getStancaBookings(db, matchId, stancaName) {
  return db.bookings.filter((b) => {
    if (b.matchId !== matchId) return false;
    if (b.stanca) return b.stanca === stancaName;
    return (b.seats || []).some((seatId) => PREFIX_TO_STAND[seatId?.[0]] === stancaName);
  });
}

export function getMatchStancas(db, match) {
  if (!match) return [];
  const { stadium } = info(db, match);
  if (!stadium) return [];
  return sections(stadium).map((s, index) => {
    const booked = getStancaBookedCount(db, match.id, s.name);
    const total = Math.max(0, Number(s.count) || 0);
    const available = Math.max(0, total - booked);
    const pct = total > 0 ? Math.min(100, Math.round((booked / total) * 100)) : 0;
    const position = getStancaPosition(db, stadium.id, s.name, index);
    const price = Number(match.prices?.[s.name]) || getDefaultPrice(s.name, position);
    return {
      name: s.name,
      total,
      booked,
      available,
      pct,
      position,
      price,
    };
  });
}

export function serializeSections(list) {
  return list.map((s) => `${s.name}:${s.count}`).join(', ');
}
