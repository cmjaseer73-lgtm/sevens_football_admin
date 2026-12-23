import DataTable from '../DataTable';

/**
 * Column definitions for team records.
 */
export function getTeamColumns() {
  return [
    ['ID', (t) => t.id],
    [
      'Team',
      (t) => t.name,
      (t) => (
        <>
          {t.logo && <img src={t.logo} alt="" className="mr-2 inline h-6 w-6" />}
          {t.name}
        </>
      ),
    ],
    ['Location', (t) => t.location],
    ['Contact', (t) => t.contact],
  ];
}

/**
 * Reusable table for displaying teams with optional row actions.
 *
 * @param {object} props
 * @param {Array<object>} props.rows - Team records.
 * @param {(team: object) => React.ReactNode} [props.actions] - Optional row action buttons.
 */
export default function TeamsTable({ rows, actions }) {
  return <DataTable rows={rows} cols={getTeamColumns()} actions={actions} />;
}
