/**
 * Reusable modal dialog overlay.
 *
 * @param {object} props
 * @param {string} props.title - Header title displayed at the top of the modal.
 * @param {() => void} props.onClose - Callback invoked when the Close button is clicked.
 * @param {React.ReactNode} props.children - Modal body content.
 */
export default function Modal({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 z-40 grid place-items-center bg-slate-900/50 p-4">
      <div className="card max-h-[90vh] w-full max-w-md overflow-auto">
        <div className="mb-3 flex justify-between">
          <h2 className="font-semibold">{title}</h2>
          <button type="button" className="alt" onClick={onClose}>
            Close
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
