import { useState, type FormEvent } from "react";
import { ClipboardList, Clock, Plus, UserCheck, Users } from "lucide-react";
import { Card } from "../components/common/Card.tsx";
import { DataTable } from "../components/common/DataTable";
import { EmptyState } from "../components/common/EmptyState";
import { Modal } from "../components/common/Modal";
import { PageHeader } from "../components/common/PageHeader";
import { StatCard } from "../components/common/StatCard";
import { StatusBadge } from "../components/common/StatusBadge";
import { useApp } from "../hooks/useApp";
import { demoDate, services } from "../data/appointments";
import { doctors } from "../data/doctors";
import { patients } from "../data/patients";
import { formatTime12 } from "../utils/dates";
import { formatWait } from "../utils/formatters.ts";
import type { QueueStatus } from "../types";

const nextAction: Partial<Record<QueueStatus, { label: string; to: QueueStatus }>> = {
  "In Queue": { label: "Call next", to: "Next" },
  Next: { label: "Start", to: "In Consultation" },
  "In Consultation": { label: "Complete", to: "Completed" },
};

const labelClass = "mb-1.5 block text-sm font-semibold text-mq-charcoal";
const inputClass = "w-full rounded-xl border border-mq-border px-4 py-3 text-sm outline-none focus:border-mq-teal";

const today = demoDate(0);

interface WalkInForm {
  patientId: string;
  doctorId: string;
  service: string;
}

export function QueuePage() {
  const { queue, appointments, clinicId, addToQueue, updateQueueStatus, updateAppointmentStatus, showToast } = useApp();
  const clinicDoctors = doctors.filter((d) => d.clinicId === clinicId);

  const [walkInOpen, setWalkInOpen] = useState(false);
  const [walkIn, setWalkIn] = useState<WalkInForm>({
    patientId: patients[0].id,
    doctorId: doctors[0].id,
    service: services[0],
  });

  const activeQueue = queue.filter(
    (q) => q.status === "In Queue" || q.status === "Next" || q.status === "In Consultation",
  );
  const waitingCount = queue.filter((q) => q.status === "In Queue" || q.status === "Next").length;
  const inConsultation = queue.filter((q) => q.status === "In Consultation").length;
  const completedCount = queue.filter((q) => q.status === "Completed").length;

  const expected = appointments.filter(
    (a) =>
      a.date === today &&
      a.clinicId === clinicId &&
      (a.status === "Pending" || a.status === "Confirmed"),
  );

  const openWalkIn = () => {
    setWalkIn({ patientId: patients[0].id, doctorId: clinicDoctors[0]?.id ?? doctors[0].id, service: services[0] });
    setWalkInOpen(true);
  };

  const checkIn = (appointmentId: string) => {
    const appointment = appointments.find((a) => a.id === appointmentId);
    if (!appointment) return;
    addToQueue(appointment.patientId, appointment.doctorId, appointment.service, { appointmentId: appointment.id });
    updateAppointmentStatus(appointment.id, "Checked In");
    showToast("success", `${appointment.patientName} checked in.`);
  };

  const handleWalkIn = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    addToQueue(walkIn.patientId, walkIn.doctorId, walkIn.service, { isWalkIn: true });
    showToast("success", "Added to the queue.");
    setWalkInOpen(false);
  };

  return (
    <>
      <PageHeader
        title="Queue & Check-In"
        subtitle="Check patients in, call them and track waiting times."
        icon={ClipboardList}
        action={
          <button
            type="button"
            onClick={openWalkIn}
            className="flex items-center gap-2 rounded-xl bg-mq-teal px-4 py-2.5 text-sm font-bold text-white hover:bg-mq-teal-dark"
          >
            <Plus size={16} /> Walk-in
          </button>
        }
      />

      <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard title="Waiting" value={String(waitingCount)} hint="Live queue" icon={Clock} tone="amber" />
        <StatCard title="In consultation" value={String(inConsultation)} hint="With doctor" icon={Users} tone="blue" />
        <StatCard title="Completed today" value={String(completedCount)} hint="Finished" icon={UserCheck} tone="green" />
      </div>

      <Card className="mb-5">
        <h2 className="mb-4 font-bold text-mq-navy">Live queue</h2>
        <DataTable headers={["Token", "Patient", "Service", "Doctor", "Wait", "Status", "Actions"]}>
          {activeQueue.map((entry) => {
            const action = nextAction[entry.status];
            const doctorName = doctors.find((d) => d.id === entry.doctorId)?.name ?? "—";
            return (
              <tr key={entry.id} className="hover:bg-mq-card-soft">
                <td className="px-4 py-3 font-bold text-mq-teal-dark">{entry.token}</td>
                <td className="px-4 py-3 font-semibold">{entry.patientName}</td>
                <td className="px-4 py-3 text-mq-muted">{entry.service}</td>
                <td className="px-4 py-3">{doctorName}</td>
                <td className="px-4 py-3">{formatWait(entry.waitMinutes)}</td>
                <td className="px-4 py-3">
                  <StatusBadge value={entry.status} />
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-2">
                    {action && (
                      <button
                        type="button"
                        onClick={() => updateQueueStatus(entry.id, action.to)}
                        className="rounded-lg bg-mq-teal-soft px-3 py-1.5 text-xs font-bold text-mq-teal-dark"
                      >
                        {action.label}
                      </button>
                    )}
                    {entry.status !== "In Consultation" && (
                      <button
                        type="button"
                        onClick={() => updateQueueStatus(entry.id, "Cancelled")}
                        className="rounded-lg bg-mq-danger-soft px-3 py-1.5 text-xs font-bold text-red-700"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </DataTable>
        {activeQueue.length === 0 && <EmptyState title="Queue entries" message="Nobody is waiting right now." />}
      </Card>

      <Card>
        <h2 className="mb-1 font-bold text-mq-navy">Expected today</h2>
        <p className="mb-4 text-xs text-mq-muted">Booked appointments that have not checked in yet</p>
        {expected.map((a) => (
          <div
            key={a.id}
            className="flex flex-wrap items-center justify-between gap-3 border-b border-mq-border py-3 last:border-0"
          >
            <div>
              <p className="font-semibold">{a.patientName}</p>
              <p className="text-xs text-mq-muted">
                {formatTime12(a.time)} · {a.doctorName} · {a.service}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <StatusBadge value={a.status} />
              <button
                type="button"
                onClick={() => checkIn(a.id)}
                className="flex items-center gap-1 rounded-lg bg-mq-teal px-3 py-2 text-xs font-bold text-white hover:bg-mq-teal-dark"
              >
                <UserCheck size={14} /> Check in
              </button>
            </div>
          </div>
        ))}
        {expected.length === 0 && <EmptyState title="Expected patients" message="Everyone booked for today has checked in." />}
      </Card>

      <Modal open={walkInOpen} title="Add walk-in to queue" onClose={() => setWalkInOpen(false)}>
        <form onSubmit={handleWalkIn} className="space-y-4">
          <div>
            <label className={labelClass}>Patient</label>
            <select
              value={walkIn.patientId}
              onChange={(e) => setWalkIn({ ...walkIn, patientId: e.target.value })}
              className={inputClass}
            >
              {patients.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelClass}>Doctor</label>
            <select
              value={walkIn.doctorId}
              onChange={(e) => setWalkIn({ ...walkIn, doctorId: e.target.value })}
              className={inputClass}
            >
              {clinicDoctors.map((d) => (
                <option key={d.id} value={d.id}>{d.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelClass}>Service</label>
            <select
              value={walkIn.service}
              onChange={(e) => setWalkIn({ ...walkIn, service: e.target.value })}
              className={inputClass}
            >
              {services.map((service) => (
                <option key={service} value={service}>{service}</option>
              ))}
            </select>
          </div>
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={() => setWalkInOpen(false)}
              className="flex-1 rounded-xl border border-mq-border py-3 text-sm font-semibold text-mq-charcoal hover:bg-mq-hover"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 rounded-xl bg-mq-teal py-3 text-sm font-bold text-white hover:bg-mq-teal-dark"
            >
              Add to queue
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
}