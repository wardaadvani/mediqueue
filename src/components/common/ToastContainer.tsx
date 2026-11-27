import { CheckCircle2, AlertCircle, Info, TriangleAlert, X } from "lucide-react";
import { useApp } from "../../hooks/useApp";
import type { ToastType } from "../../types";

const toastStyles: Record<ToastType, string> = {
  success: "border-mq-success bg-mq-success-soft text-mq-navy",
  error: "border-mq-danger bg-mq-danger-soft text-mq-navy",
  warning: "border-mq-warning bg-mq-warning-soft text-mq-navy",
  info: "border-mq-sky bg-mq-info-soft text-mq-navy",
};

const toastIcons: Record<ToastType, typeof CheckCircle2> = {
  success: CheckCircle2,
  error: AlertCircle,
  warning: TriangleAlert,
  info: Info,
};

export function ToastContainer() {
  const { toasts, dismissToast } = useApp();

  return (
    <div aria-live="polite" className="fixed bottom-4 right-4 z-[60] flex w-80 flex-col gap-3">
      {toasts.map((toast) => {
        const Icon = toastIcons[toast.type];
        return (
          <div
            key={toast.id}
            className={`mq-fade-up flex items-start gap-3 rounded-xl border-l-4 p-4 shadow-mq-pop ${toastStyles[toast.type]}`}
          >
            <Icon size={18} className="mt-0.5 shrink-0" />
            <p className="flex-1 text-sm">{toast.message}</p>
            <button type="button" onClick={() => dismissToast(toast.id)} aria-label="Dismiss" className="text-mq-muted hover:text-mq-navy">
              <X size={16} />
            </button>
          </div>
        );
      })}
    </div>
  );
}