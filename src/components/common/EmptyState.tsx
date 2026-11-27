import { Inbox } from "lucide-react";

export function EmptyState({ title, message }: { title: string; message?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 py-12 text-center">
      <Inbox size={28} className="text-mq-muted" />
      <p className="text-sm font-semibold text-mq-charcoal">No {title.toLowerCase()} found</p>
      <p className="text-xs text-mq-muted">{message ?? "Try changing your search or filters."}</p>
    </div>
  );
}