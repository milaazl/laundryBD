import { AlertTriangle } from 'lucide-react';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Hapus',
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-black/30 backdrop-blur-[2px] no-print">
      <div
        role="alertdialog"
        aria-modal="true"
        className="mac-glass-strong rounded-[16px] w-full max-w-[340px] p-6 text-center"
      >
        <div className="w-12 h-12 rounded-full mx-auto mb-3.5 flex items-center justify-center bg-[#FF453A]/15 text-[#FF453A]">
          <AlertTriangle className="w-6 h-6" />
        </div>
        <h3 className="text-[16px] font-bold mb-1.5">{title}</h3>
        <p className="text-[13px] opacity-75 mb-5 leading-relaxed">{message}</p>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="btn-mac-secondary flex-1 py-2 px-4 text-[13px] font-medium cursor-pointer"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="btn-mac-danger flex-1 py-2 px-4 text-[13px] font-medium cursor-pointer"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
