import { AlertTriangle, X } from 'lucide-react';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  danger = false,
  busy = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs"
    >
      <div className="w-full max-w-md overflow-hidden rounded-[6px] border border-white/15 bg-[#151515] shadow-2xl">
        <div
          className={`h-[3px] w-full ${danger ? 'bg-red-500' : 'bg-[#FFDE00]'}`}
          aria-hidden="true"
        />
        <div className="p-6">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <div
                className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-[4px] ${
                  danger ? 'bg-red-500/15 text-red-400' : 'bg-[#FFDE00]/15 text-[#FFDE00]'
                }`}
              >
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div>
                <h3
                  id="confirm-dialog-title"
                  className="font-heading text-base font-extrabold uppercase tracking-wide text-white"
                >
                  {title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#B8B8B8]">{description}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={onCancel}
              disabled={busy}
              aria-label="Close dialog"
              className="rounded p-1 text-white/50 hover:bg-white/10 hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-6 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onCancel}
              disabled={busy}
              className="rounded-[4px] border border-white/15 bg-[#1E1E1E] px-4 py-2 text-xs font-bold uppercase tracking-wider text-white/90 hover:border-white/30 cursor-pointer disabled:opacity-50"
            >
              {cancelLabel}
            </button>
            <button
              type="button"
              onClick={onConfirm}
              disabled={busy}
              className={`rounded-[4px] px-5 py-2 text-xs font-extrabold uppercase tracking-wider cursor-pointer disabled:opacity-50 ${
                danger
                  ? 'bg-red-600 text-white hover:bg-red-500'
                  : 'bg-[#FFDE00] text-[#080808] hover:bg-[#FFE83D]'
              }`}
            >
              {busy ? 'Processing...' : confirmLabel}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
