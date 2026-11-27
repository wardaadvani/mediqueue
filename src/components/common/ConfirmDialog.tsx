import { Modal } from "./Modal";

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({ open, title, message, confirmLabel = "Confirm", onConfirm, onCancel }: ConfirmDialogProps) {
  return (
    <Modal open={open} title={title} onClose={onCancel}>
      <p className="text-sm text-mq-charcoal">{message}</p>
      <div className="mt-6 flex gap-3">
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 rounded-xl border border-mq-border py-3 text-sm font-semibold text-mq-charcoal hover:bg-mq-hover"
        >
          Keep
        </button>
        <button type="button" onClick={onConfirm} className="flex-1 rounded-xl bg-mq-danger py-3 text-sm font-bold text-white hover:opacity-90">
          {confirmLabel}
        </button>
      </div>
    </Modal>
  );
}