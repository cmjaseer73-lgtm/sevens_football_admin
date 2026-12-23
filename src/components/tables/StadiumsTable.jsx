import DataTable from '../DataTable';
import { capacity } from '../../utils';

/**
 * Column definitions for stadium records.
 */
export function getStadiumColumns() {
  return [
    ['Stadium', (s) => s.name],
    ['Location', (s) => s.location],
    ['Sections', (s) => s.sections],
    ['Capacity', capacity],
  ];
}

/**
 * Reusable table for displaying stadiums and their capacities.
 *
 * @param {object} props
 * @param {Array<object>} props.rows - Stadium records.
 * @param {(stadium: object) => React.ReactNode} [props.actions] - Optional row action buttons.
 */
export default function StadiumsTable({ rows, actions }) {
  return <DataTable rows={rows} cols={getStadiumColumns()} actions={actions} />;
}
