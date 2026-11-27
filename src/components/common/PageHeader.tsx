import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

interface PageHeaderProps {
  title: string;
  subtitle: string;
  icon: LucideIcon;
  action?: ReactNode;
}

export function PageHeader({ title, subtitle, icon: Icon, action }: PageHeaderProps) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-mq-teal-dark">
          <Icon size={16} /> MediQueue / {title}
        </div>
        <h1 className="text-2xl font-extrabold tracking-tight text-mq-navy sm:text-3xl">{title}</h1>
        <p className="mt-1 text-sm text-mq-muted">{subtitle}</p>
      </div>
      {action}
    </div>
  );
}