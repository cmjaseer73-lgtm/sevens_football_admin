import DataTable from '../DataTable';
import { info, money, priceOf, sections } from '../../utils';

/**
 * Builds column definitions for a list of matches.
 * Exported so callers (e.g. `Crud` detail modal) can reuse the exact same column accessors.
 */
export function getMatchColumns(db) {
  const renderLogo = (teamId) => {
    const team = db.teams.find((t) => t.id === teamId);
    return team?.logo && <img src={team.logo} alt="" className="inline h-6 w-6" />;
  };

  return [
    ['ID', (m) => m.id],
    [
      'Match',
      (m) => info(db, m).title,
      (m) => (
        <>
          {renderLogo(m.homeId)}
          {info(db, m).title}
          {renderLogo(m.awayId)}
        </>
      ),
    ],
    ['Kick-off', (m) => `${m.date} ${m.time}`],
    ['Stadium', (m) => `${info(db, m).stadium?.name}, ${info(db, m).stadium?.location}`],
    ['Status', (m) => m.status],
    ['Price from', (m) => money(Math.min(...sections(info(db, m).stadium).map((s) => priceOf(m, s.name))))],
    [
      'Booked / free / total',
      (m) => {
        const summary = info(db, m);
        return `${summary.booked} / ${summary.available} / ${summary.total}`;
      },
    ],
  ];
}

/**
 * Reusable table for displaying matches with status filtering and custom row actions.
 *
 * @param {object} props
 * @param {Array<object>} props.rows - Match records.
 * @param {object} props.db - Store database snapshot used for team/stadium lookups.
 * @param {(match: object) => React.ReactNode} [props.actions] - Optional row action buttons.
 */
export default function MatchesTable({ rows, db, actions }) {
  return <DataTable rows={rows} cols={getMatchColumns(db)} filter={(m) => m.status} actions={actions} />;
}
