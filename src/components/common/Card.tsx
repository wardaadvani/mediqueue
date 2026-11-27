import type { ReactNode } from "react";

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-2xl border border-mq-border bg-white p-5 shadow-mq-card ${className}`}>
      {children}
    </section>
  );
}