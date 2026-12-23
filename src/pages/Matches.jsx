import Crud from '../components/Crud';
import MatchesTable, { getMatchColumns } from '../components/tables/MatchesTable';

const collectionOptions = (key) => (db) => db[key].map((item) => [item.id, item.name]);
const staticOptions = (values) => () => values.map((value) => [value, value]);

/**
 * Matches management page powered by `Crud` and `MatchesTable`.
 */
export default function Matches() {
  return (
    <Crud
      coll="matches"
      prefix="M"
      fields={[
        { key: 'homeId', label: 'Home team', options: collectionOptions('teams') },
        { key: 'awayId', label: 'Away team', options: collectionOptions('teams') },
        { key: 'stadiumId', label: 'Stadium', options: collectionOptions('stadiums') },
        { key: 'date', label: 'Date', type: 'date' },
        { key: 'time', label: 'Kick-off', type: 'time' },
        { key: 'status', label: 'Status', options: staticOptions(['Upcoming', 'Live', 'Completed', 'Cancelled']) },
      ]}
      validate={(m, db) => {
        if (m.homeId === m.awayId) return 'Choose two different teams';
        const previous = db.matches.find((x) => x.id === m.id);
        if (
          previous &&
          previous.stadiumId !== m.stadiumId &&
          (db.bookings.some((b) => b.matchId === m.id) || Object.keys(db.flags).some((k) => k.startsWith(m.id + ':')))
        ) {
          return 'This match has seats in use, so its stadium cannot change';
        }
      }}
      remove={(m, db) => ({
        bookings: db.bookings.filter((b) => b.matchId !== m.id),
        flags: Object.fromEntries(Object.entries(db.flags).filter(([k]) => !k.startsWith(m.id + ':'))),
      })}
      cols={getMatchColumns}
      renderTable={({ rows, db, actions }) => <MatchesTable rows={rows} db={db} actions={actions} />}
    />
  );
}
