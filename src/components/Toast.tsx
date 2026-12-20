import {
  CheckCircle2,
  AlertCircle,
  Info,
  X,
} from 'lucide-react';
import type { ToastMessage } from '../hooks/useExpenseStore';

interface ToastContainerProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export function ToastContainer({ toasts, onDismiss }: ToastContainerProps) {
  if (toasts.length === 0) return null;

  return (
    <div
      className="no-print pointer-events-none fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-full px-4 sm:px-0"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const toneClasses =
          toast.tone === 'error'
            ? 'bg-rose-900 text-rose-50 border-rose-700'
            : toast.tone === 'info'
              ? 'bg-slate-900 text-slate-50 border-slate-700'
              : 'bg-brand-900 text-brand-50 border-brand-700';

        const Icon =
          toast.tone === 'error' ? AlertCircle : toast.tone === 'info' ? Info : CheckCircle2;

        return (
          <div
            key={toast.id}
            role="status"
            className={`pointer-events-auto flex items-center gap-3 rounded-xl border px-4 py-3 text-sm font-medium shadow-lg ${toneClasses}`}
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span className="flex-1">{toast.message}</span>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              className="rounded-md p-0.5 opacity-75 transition hover:opacity-100"
              aria-label="Dismiss notification"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
