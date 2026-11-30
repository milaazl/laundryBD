import { CheckCircle2, AlertTriangle, Info, X } from 'lucide-react';
import type { ToastItem } from '../types/laundry';

interface ToastCenterProps {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}

export function ToastCenter({ toasts, onDismiss }: ToastCenterProps) {
  if (toasts.length === 0) return null;

  return (
    <div className="fixed top-9 right-4 z-[70] flex flex-col gap-2.5 w-[340px] max-w-[calc(100vw-2rem)] no-print">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          role="alert"
          className="mac-glass-strong rounded-[14px] px-3.5 py-3 flex items-start gap-2.5 animate-[macToastIn_200ms_ease]"
        >
          {toast.type === 'success' && <CheckCircle2 className="w-5 h-5 text-[#30D158] shrink-0 mt-0.5" />}
          {toast.type === 'error' && <AlertTriangle className="w-5 h-5 text-[#FF453A] shrink-0 mt-0.5" />}
          {toast.type === 'info' && <Info className="w-5 h-5 text-[#007AFF] dark:text-[#0A84FF] shrink-0 mt-0.5" />}
          <div className="flex-1 min-w-0">
            <div className="text-[13px] font-semibold leading-tight">{toast.title}</div>
            <div className="text-[12.5px] opacity-75 mt-0.5 leading-snug">{toast.message}</div>
          </div>
          <button
            type="button"
            onClick={() => onDismiss(toast.id)}
            className="p-1 rounded-md opacity-60 hover:opacity-100 transition-opacity cursor-pointer"
            aria-label="Tutup notifikasi"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
