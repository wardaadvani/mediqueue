import { useState, type FormEvent } from "react";
import { HeartPulse } from "lucide-react";
import { useAuth } from "../context/authcontext.tsx";

const inputClass = "w-full rounded-xl border border-mq-border px-4 py-3 text-sm outline-none focus:border-mq-teal";
const labelClass = "mb-1.5 block text-sm font-semibold text-mq-charcoal";

export function LoginPage() {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setBusy(true);
    login(email.trim(), password)
      .catch((err: Error) => setError(err.message))
      .finally(() => setBusy(false));
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-white p-4">
      <div className="w-full max-w-sm rounded-2xl border border-mq-border bg-white p-8 shadow-mq-card">
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="rounded-2xl bg-gradient-to-br from-mq-teal to-mq-teal-dark p-3 text-white">
            <HeartPulse size={28} />
          </div>
          <h1 className="mt-3 text-2xl font-extrabold text-mq-navy">MediQueue</h1>
          <p className="text-xs text-mq-muted">Login karke aage badhein</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className={labelClass}>Email</label>
            <input type="email" required className={inputClass} value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div>
            <label className={labelClass}>Password</label>
            <input type="password" required className={inputClass} value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>

          {error && <p className="rounded-lg bg-mq-danger-soft px-3 py-2 text-xs text-red-700">{error}</p>}

          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-xl bg-mq-teal py-3 text-sm font-bold text-white hover:bg-mq-teal-dark disabled:opacity-50"
          >
            {busy ? "Login ho raha hai..." : "Login"}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-mq-muted">
          Demo: admin@mediqueue.demo · password demo123
        </p>
      </div>
    </div>
  );
}