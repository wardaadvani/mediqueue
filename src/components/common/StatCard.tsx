import type { LucideIcon } from "lucide-react";
import { Card } from "./Card.tsx";

type Tone = "teal" | "blue" | "green" | "amber" | "rose";

const toneClasses: Record<Tone, string> = {
  teal: "bg-mq-teal-soft text-mq-teal-dark",
  blue: "bg-mq-info-soft text-mq-info",
  green: "bg-mq-success-soft text-mq-success",
  amber: "bg-mq-warning-soft text-mq-warning",
  rose: "bg-mq-danger-soft text-mq-danger",
};

interface StatCardProps {
  title: string;
  value: string;
  hint: string;
  icon: LucideIcon;
  tone?: Tone;
}

export function StatCard({ title, value, hint, icon: Icon, tone = "teal" }: StatCardProps) {
  return (
    <Card className="transition hover:-translate-y-1 hover:shadow-mq-pop">
      <div className="flex items-center justify-between">
        <span className={`rounded-2xl p-3 ${toneClasses[tone]}`}>
          <Icon size={22} />
        </span>
        <span className="text-xs font-semibold text-mq-teal-dark">{hint}</span>
      </div>
      <p className="mt-4 text-sm text-mq-muted">{title}</p>
      <p className="mt-1 text-3xl font-extrabold text-mq-navy">{value}</p>
    </Card>
  );
}