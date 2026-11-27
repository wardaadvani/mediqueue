type Tone = "success" | "warning" | "danger" | "info" | "teal" | "neutral";

const toneClasses: Record<Tone, string> = {
  success: "bg-mq-success-soft text-emerald-700",
  warning: "bg-mq-warning-soft text-amber-700",
  danger: "bg-mq-danger-soft text-red-700",
  info: "bg-mq-info-soft text-blue-700",
  teal: "bg-mq-teal-soft text-mq-teal-dark",
  neutral: "bg-slate-100 text-mq-muted",
};

const statusTone: Record<string, Tone> = {
  Active: "success", Available: "success", Confirmed: "success", Completed: "success",
  Paid: "success", Approved: "success", Open: "success",
  Pending: "warning", Busy: "warning", "In Review": "warning", Maintenance: "warning",
  Submitted: "info", "Checked In": "info", "In Queue": "info", "In Consultation": "info", Occupied: "info",
  Next: "teal",
  Overdue: "danger", Cancelled: "danger", "No Show": "danger", Rejected: "danger", "On Leave": "danger",
  Inactive: "neutral", Closed: "neutral", Refunded: "neutral", "On Break": "neutral",
};

export function StatusBadge({ value }: { value: string }) {
  const tone = statusTone[value] ?? "neutral";
  return (
    <span className={`inline-flex whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${toneClasses[tone]}`}>
      {value}
    </span>
  );
}