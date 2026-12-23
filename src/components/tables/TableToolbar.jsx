/**
 * Reusable search and dropdown filter toolbar for data tables.
 *
 * @param {object} props
 * @param {string} props.query - Current search query string.
 * @param {(value: string) => void} props.onQueryChange - Callback when search input changes.
 * @param {string} [props.searchPlaceholder='Search'] - Placeholder text for search input.
 * @param {Array<string>} [props.filterOptions] - Distinct filter values for the dropdown.
 * @param {string} [props.selectedFilter=''] - Currently selected filter value.
 * @param {(value: string) => void} [props.onFilterChange] - Callback when filter selection changes.
 */
export default function TableToolbar({
  query,
  onQueryChange,
  searchPlaceholder = 'Search',
  filterOptions,
  selectedFilter = '',
  onFilterChange,
}) {
  return (
    <div className="mb-3 flex flex-wrap gap-2">
      <input
        className="inp"
        placeholder={searchPlaceholder}
        value={query}
        onChange={(e) => onQueryChange(e.target.value)}
      />
      {filterOptions && onFilterChange && (
        <select
          className="inp"
          value={selectedFilter}
          onChange={(e) => onFilterChange(e.target.value)}
        >
          <option value="">All</option>
          {filterOptions.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      )}
    </div>
  );
}
