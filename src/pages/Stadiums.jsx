import Crud from '../components/Crud';
import StadiumsTable, { getStadiumColumns } from '../components/tables/StadiumsTable';
import { live, seatIds, sections, STAND } from '../utils';

/**
 * Stadiums management page powered by `Crud` and `StadiumsTable`.
 */
export default function Stadiums() {
  return (
    <Crud
      coll="stadiums"
      prefix="S"
      fields={[
        { key: 'name', label: 'Stadium name' },
        { key: 'location', label: 'Location' },
        { key: 'sections', label: 'Gallery sections (Name:seats, …)' },
      ]}
      validate={(s, db) => {
        const list = sections(s);
        if (
          !list.length ||
          list.length !== s.sections.split(',').length ||
          list.some((x) => !x.name || !STAND[x.name] || !(x.count > 0 && x.count <= STAND[x.name]?.[2] && Number.isInteger(x.count))) ||
          new Set(list.map((x) => x.name)).size !== list.length
        ) {
          return 'Use North, South, East or West Stand or VIP Gallery once each, within capacity (240, 240, 128, 128, 90)';
        }
        const matchIds = db.matches.filter((m) => m.stadiumId === s.id).map((m) => m.id);
        const used = [
          ...live(db)
            .filter((b) => matchIds.includes(b.matchId))
            .flatMap((b) => b.seats),
          ...Object.keys(db.flags)
            .map((k) => k.split(':'))
            .filter((k) => matchIds.includes(k[0]))
            .map((k) => k[1]),
        ];
        if (used.some((id) => !list.some((x) => seatIds(x.name, x.count).includes(id)))) {
          return 'Booked or blocked seats would be removed';
        }
      }}
      remove={(s, db) => (db.matches.some((m) => m.stadiumId === s.id) ? 'Delete this stadium’s matches first' : {})}
      cols={getStadiumColumns}
      renderTable={({ rows, actions }) => <StadiumsTable rows={rows} actions={actions} />}
    />
  );
}
