import { useEffect, useState, type FormEvent } from "react";
import { Settings } from "lucide-react";
import { Card } from "../components/common/Card";
import { PageHeader } from "../components/common/PageHeader";
import { useApp } from "../hooks/useApp";
import { api } from "../service/api.ts";
import { slotMinuteOptions } from "../data/schedules";
import { defaultSettings } from "../data/settings";
import type { AppSettings, NotificationSettings } from "../types";

type ToggleKey = Exclude<keyof NotificationSettings, "reminderHoursBefore">;

const toggles: { key: ToggleKey; label: string; hint: string }[] = [
  { key: "emailAlerts", label: "Email alerts", hint: "Send clinic updates by email" },
  { key: "smsReminders", label: "SMS reminders", hint: "Remind patients before their appointment" },
  { key: "queueAlerts", label: "Queue alerts", hint: "Notify staff when the queue changes" },
  { key: "billingAlerts", label: "Billing alerts", hint: "Notify staff about overdue invoices" },
];

const labelClass = "mb-1.5 block text-sm font-semibold text-mq-charcoal";
const inputClass = "w-full rounded-xl border border-mq-border px-4 py-3 text-sm outline-none focus:border-mq-teal";

function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (value: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative h-7 w-12 shrink-0 rounded-full transition ${checked ? "bg-mq-teal" : "bg-slate-300"}`}
    >
      <span
        className={`absolute left-1 top-1 block h-5 w-5 rounded-full bg-white transition ${
          checked ? "translate-x-5" : "translate-x-0"
        }`}
      />
    </button>
  );
}

export function SettingsPage() {
  const { showToast } = useApp();
  const [draft, setDraft] = useState<AppSettings>(defaultSettings);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api
      .get<Partial<AppSettings>>("/settings")
      .then((data) => {
        if (data && data.clinic && data.notifications) {
          setDraft({ clinic: data.clinic, notifications: data.notifications } as AppSettings);
        }
      })
      .catch(() => showToast("error", "Settings load nahi hui. Server chal raha hai?"));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSave = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    api
      .put("/settings", draft)
      .then(() => showToast("success", "Settings saved."))
      .catch((err: Error) => showToast("error", err.message))
      .finally(() => setSaving(false));
  };

  return (
    <>
      <PageHeader title="Settings" subtitle="Clinic details and notification preferences." icon={Settings} />

      <form onSubmit={handleSave} className="max-w-3xl space-y-6">
        <Card>
          <h2 className="mb-4 font-bold text-mq-navy">Clinic details</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className={labelClass}>Clinic name</label>
              <input
                className={inputClass}
                value={draft.clinic.clinicName}
                onChange={(e) => setDraft({ ...draft, clinic: { ...draft.clinic, clinicName: e.target.value } })}
              />
            </div>
            <div>
              <label className={labelClass}>Contact email</label>
              <input
                type="email"
                className={inputClass}
                value={draft.clinic.contactEmail}
                onChange={(e) => setDraft({ ...draft, clinic: { ...draft.clinic, contactEmail: e.target.value } })}
              />
            </div>
            <div>
              <label className={labelClass}>Contact phone</label>
              <input
                className={inputClass}
                value={draft.clinic.contactPhone}
                onChange={(e) => setDraft({ ...draft, clinic: { ...draft.clinic, contactPhone: e.target.value } })}
              />
            </div>
            <div>
              <label className={labelClass}>Default slot length</label>
              <select
                className={inputClass}
                value={draft.clinic.defaultSlotMinutes}
                onChange={(e) =>
                  setDraft({ ...draft, clinic: { ...draft.clinic, defaultSlotMinutes: Number(e.target.value) } })
                }
              >
                {slotMinuteOptions.map((minutes) => (
                  <option key={minutes} value={minutes}>{minutes} minutes</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelClass}>Timezone</label>
              <input className={inputClass} value={draft.clinic.timezone} disabled />
            </div>
          </div>
        </Card>

        <Card>
          <h2 className="mb-2 font-bold text-mq-navy">Notifications</h2>
          {toggles.map((t) => (
            <div key={t.key} className="flex items-center justify-between gap-4 border-b border-mq-border py-4 last:border-0">
              <div>
                <p className="text-sm font-semibold">{t.label}</p>
                <p className="text-xs text-mq-muted">{t.hint}</p>
              </div>
              <Toggle
                label={t.label}
                checked={draft.notifications[t.key]}
                onChange={(value) =>
                  setDraft({ ...draft, notifications: { ...draft.notifications, [t.key]: value } })
                }
              />
            </div>
          ))}
        </Card>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-mq-teal px-6 py-3 text-sm font-bold text-white hover:bg-mq-teal-dark disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save settings"}
          </button>
        </div>
      </form>
    </>
  );
}