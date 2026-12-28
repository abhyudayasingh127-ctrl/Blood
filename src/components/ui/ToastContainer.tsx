import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useBloodBank } from '../../context/BloodBankContext';

export function ToastContainer() {
  const { toasts, dismissToast } = useBloodBank();
  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed top-4 right-4 z-[60] flex flex-col gap-2 w-[calc(100vw-2rem)] max-w-sm pointer-events-none no-print"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const icon =
          toast.tone === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          ) : toast.tone === 'error' ? (
            <AlertCircle className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0" />
          ) : toast.tone === 'warning' ? (
            <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
          ) : (
            <Info className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
          );

        return (
          <div
            key={toast.id}
            className="pointer-events-auto animate-kc-fade-in flex items-center gap-3 px-4 py-3 rounded-xl bg-white dark:bg-[#191E28] border border-slate-200 dark:border-slate-700 shadow-lg text-sm text-slate-900 dark:text-slate-100"
          >
            {icon}
            <span className="flex-1 leading-snug">{toast.message}</span>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              aria-label="Dismiss notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
