import type { ReactNode } from "react";
import { X } from "lucide-react";

interface ModalProps {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
}

export function Modal({ open, title, onClose, children }: ModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-mq-navy/40 p-4" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(event) => event.stopPropagation()}
        className="mq-scale-in w-full max-w-md rounded-2xl bg-white p-6 shadow-mq-pop"
      >
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-xl font-bold text-mq-navy">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="rounded-lg p-2 text-mq-muted hover:bg-mq-hover">
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}