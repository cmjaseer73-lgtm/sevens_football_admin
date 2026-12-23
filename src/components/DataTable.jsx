import { useState } from 'react';
import TablePagination from './tables/TablePagination';
import TableToolbar from './tables/TableToolbar';

/**
 * Searchable, filterable, sortable, and paginated data table.
 *
 * @param {object} props
 * @param {Array<object>} props.rows - Array of data records (each must have a unique `id`).
 * @param {Array<[string, (row: object) => any, ((row: object) => React.ReactNode)?]>} props.cols - Column definitions: `[header, accessor, optionalRenderer]`.
 * @param {(row: object) => string} [props.filter] - Optional accessor used to populate the dropdown filter.
 * @param {(row: object) => React.ReactNode} [props.actions] - Optional row action buttons renderer.
 * @param {number} [props.pageSize=8] - Number of rows per page.
 * @param {string} [props.emptyMessage='No records match.'] - Message shown when no rows match.
 */
export default function DataTable({
  rows,
  cols,
  filter,
  actions,
  pageSize = 8,
  emptyMessage = 'No records match.',
}) {
  const [query, setQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('');
  const [sort, setSort] = useState([0, 1]);
  const [page, setPage] = useState(0);

  const filtered = rows.filter(
    (row) =>
      cols.map((col) => col[1](row)).join(' ').toLowerCase().includes(query.toLowerCase()) &&
      (!selectedFilter || filter(row) === selectedFilter)
  );

  const sortAccessor = cols[sort[0]][1];
  const sorted = [...filtered].sort(
    (a, b) => String(sortAccessor(a)).localeCompare(String(sortAccessor(b)), undefined, { numeric: true }) * sort[1]
  );

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const currentPage = Math.min(page, totalPages - 1);
  const visibleRows = sorted.slice(currentPage * pageSize, currentPage * pageSize + pageSize);
  const filterOptions = filter ? [...new Set(rows.map(filter))] : undefined;

  return (
    <div className="card">
      <TableToolbar
        query={query}
        onQueryChange={(value) => {
          setQuery(value);
          setPage(0);
        }}
        filterOptions={filterOptions}
        selectedFilter={selectedFilter}
        onFilterChange={(value) => {
          setSelectedFilter(value);
          setPage(0);
        }}
      />

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="text-slate-500">
            <tr>
              {cols.map(([header], index) => (
                <th
                  key={header}
                  className="cursor-pointer p-2"
                  onClick={() => setSort([index, sort[0] === index ? -sort[1] : 1])}
                >
                  {header}
                </th>
              ))}
              {actions && <th />}
            </tr>
          </thead>
          <tbody>
            {visibleRows.map((row) => (
              <tr key={row.id} className="border-t hover:bg-slate-50">
                {cols.map(([header, accessor, render]) => (
                  <td key={header} className="p-2">
                    {render ? render(row) : accessor(row)}
                  </td>
                ))}
                {actions && <td className="flex justify-end gap-1 p-2">{actions(row)}</td>}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {!sorted.length && <p className="p-4 text-slate-500">{emptyMessage}</p>}

      <TablePagination currentPage={currentPage} totalPages={totalPages} onPageChange={setPage} />
    </div>
  );
}
