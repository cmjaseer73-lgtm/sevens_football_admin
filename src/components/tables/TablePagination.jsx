/**
 * Reusable pagination controls for data tables.
 *
 * @param {object} props
 * @param {number} props.currentPage - Zero-based current page index.
 * @param {number} props.totalPages - Total number of pages (at least 1).
 * @param {(nextPage: number) => void} props.onPageChange - Callback invoked when changing pages.
 */
export default function TablePagination({ currentPage, totalPages, onPageChange }) {
  return (
    <div className="mt-3 flex items-center justify-end gap-2 text-sm">
      <button
        type="button"
        className="alt"
        disabled={currentPage <= 0}
        onClick={() => onPageChange(currentPage - 1)}
      >
        Previous
      </button>
      <span>
        {currentPage + 1} / {totalPages}
      </span>
      <button
        type="button"
        className="alt"
        disabled={currentPage >= totalPages - 1}
        onClick={() => onPageChange(currentPage + 1)}
      >
        Next
      </button>
    </div>
  );
}
