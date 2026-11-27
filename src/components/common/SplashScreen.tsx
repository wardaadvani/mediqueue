import { HeartPulse } from "lucide-react";

export function SplashScreen() {
  return (
    <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-white">
      <div className="splash-logo rounded-3xl bg-gradient-to-br from-mq-teal to-mq-teal-dark p-5 text-white shadow-mq-pop">
        <HeartPulse size={44} />
      </div>
      <h1 className="splash-text mt-6 text-3xl font-extrabold text-mq-navy">MediQueue</h1>
      <p className="splash-text mt-1 text-sm text-mq-muted" style={{ animationDelay: "0.3s" }}>
        Smart Healthcare Operations
      </p>
      <div className="mt-8 h-1.5 w-48 overflow-hidden rounded-full bg-mq-teal-soft">
        <div className="splash-bar h-full rounded-full bg-mq-teal" />
      </div>
    </div>
  );
}