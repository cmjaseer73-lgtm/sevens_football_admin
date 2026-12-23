import Crud from '../components/Crud';
import TeamsTable, { getTeamColumns } from '../components/tables/TeamsTable';

/**
 * Teams management page powered by `Crud` and `TeamsTable`.
 */
export default function Teams() {
  return (
    <Crud
      coll="teams"
      prefix="T"
      fields={[
        { key: 'name', label: 'Team name' },
        { key: 'logo', label: 'Logo', type: 'file' },
        { key: 'location', label: 'Location' },
        { key: 'description', label: 'Description' },
        { key: 'contact', label: 'Contact number', type: 'tel', pattern: '[0-9+ ]{10,15}' },
      ]}
      remove={(team, db) =>
        db.matches.some((m) => m.homeId === team.id || m.awayId === team.id)
          ? 'Delete this team’s matches first'
          : {}
      }
      cols={getTeamColumns}
      renderTable={({ rows, actions }) => <TeamsTable rows={rows} actions={actions} />}
    />
  );
}
