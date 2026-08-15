import toast from 'react-hot-toast';
import { AlertTriangle } from 'lucide-react';

export default function ConfirmModal({
  open,
  title = 'Are you sure?',
  message,
  confirmText = 'Delete',
  cancelText = 'Cancel',
  danger = true,
  loading = false,
  onConfirm,
  onCancel,
}) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onClick={onCancel}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-admin-border bg-admin-panel p-6 shadow-2xl admin-fade"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start gap-4">
          <div
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${
              danger ? 'bg-red-500/15 text-red-500' : 'bg-admin-accent/15 text-admin-accent'
            }`}
          >
            <AlertTriangle size={22} />
          </div>
          <div>
            <h3 className="text-lg font-bold text-admin-text">{title}</h3>
            <p className="mt-1 text-sm text-admin-muted">{message}</p>
          </div>
        </div>
        <div className="mt-6 flex justify-end gap-3">
          <button className="admin-btn-secondary" onClick={onCancel}>
            {cancelText}
          </button>
          <button
            className={danger ? 'admin-btn-danger' : 'admin-btn-primary'}
            disabled={loading}
            onClick={() => {
              try {
                onConfirm();
              } catch {
                toast.error('Something went wrong.');
              }
            }}
          >
            {loading && <span className="admin-spinner" style={{ width: 16, height: 16 }} />}
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}