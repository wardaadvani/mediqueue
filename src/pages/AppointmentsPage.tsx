import { useEffect, useState, type FormEvent } from "react";
import { CalendarDays, CheckCircle2, Clock, Plus } from "lucide-react";
import { Card } from "../components/common/Card";
import { ConfirmDialog } from "../components/common/ConfirmDialog";
import { DataTable } from "../components/common/DataTable";
import { EmptyState } from "../components/common/EmptyState";
import { Modal } from "../components/common/Modal";
import { PageHeader } from "../components/common/PageHeader";
import { SearchInput } from "../components/common/SearchInput";
import { StatCard } from "../components/common/StatCard";
import { StatusBadge } from "../components/common/StatusBadge";
import { useApp } from "../hooks/useApp";
import { useSearchFilter } from "../hooks/useSearchFilter";
import { demoDate, services } from "../data/appointments";
import { api } from "../service/api.ts";
import { buildTimeSlots, formatTime12 } from "../utils/dates";
import type { Appointment, AppointmentStatus, BookingFormValues, Weekday } from "../types";

const STATUS_FILTERS: ("All" | AppointmentStatus)[] = [
  "All", "Pending", "Confirmed", "Checked In", "In Consultation", "Completed", "Cancelled", "No Show",
];

const labelClass = "mb-1.5 block text-sm font-semibold text-mq-charcoal";
const inputClass = "w-full rounded-xl border border-mq-border px-4 py-3 text-sm outline-none focus:border-mq-teal";

interface ApiPatient {
  _id: string;
  name: string;
}

interface ApiDoctor {
  _id: string;
  name: string;
  specialty: string;
  clinicId: string;
}

interface ApiSchedule {
  _id: string;
  doctor: string | { _id: string };
  day: Weekday;
  startTime: string;
  endTime: string;
  slotMinutes: number;
  isActive: boolean;
}

/** Free slots for a doctor on a date, from their schedule minus existing bookings. */
function getFreeSlots(
  doctorId: string,
  date: string,
  booked: Appointment[],
  schedules: ApiSchedule[],
): string[] {
  if (!doctorId || !date) return [];

  const weekday = new Date(`${date}T00:00:00`).toLocaleDateString("en-US", { weekday: "long" }) as Weekday;
  const schedule = schedules.find((s) => {
    const sid = typeof s.doctor === "string" ? s.doctor : s.doctor._id;
    return sid === doctorId && s.day === weekday && s.isActive;
  });
  if (!schedule) return [];

  const takenTimes = booked
    .filter((a) => a.doctorId === doctorId && a.date === date && a.status !== "Cancelled")
    .map((a) => a.time);

  return buildTimeSlots(schedule.startTime, schedule.endTime, schedule.slotMinutes)
    .map((slot) => slot.time)
    .filter((time) => !takenTimes.includes(time));
}

export function AppointmentsPage() {
  const { appointments, bookAppointment, updateAppointmentStatus, showToast, clinicId } = useApp();
  const [statusFilter, setStatusFilter] = useState<"All" | AppointmentStatus>("All");
  const [query, setQuery] = useState("");
  const [bookingOpen, setBookingOpen] = useState(false);
  const [cancelTarget, setCancelTarget] = useState<Appointment | null>(null);

  const [patients, setPatients] = useState<ApiPatient[]>([]);
  const [doctors, setDoctors] = useState<ApiDoctor[]>([]);
  const [schedules, setSchedules] = useState<ApiSchedule[]>([]);
  const [form, setForm] = useState<BookingFormValues>({
    patientId: "",
    doctorId: "",
    date: demoDate(0),
    time: "",
    service: services[0],
  });

  useEffect(() => {
    api
      .get<ApiPatient[]>("/patients")
      .then(setPatients)
      .catch(() => showToast("error", "Patients load nahi hue."));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    api
      .get<ApiDoctor[]>(`/doctors?clinicId=${clinicId}`)
      .then(setDoctors)
      .catch(() => showToast("error", "Doctors load nahi hue."));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clinicId]);

  useEffect(() => {
    api
      .get<ApiSchedule[]>("/schedules")
      .then(setSchedules)
      .catch(() => showToast("error", "Schedules load nahi hue."));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const clinicAppointments = appointments.filter((a) => a.clinicId === clinicId);
  const byStatus =
    statusFilter === "All" ? clinicAppointments : clinicAppointments.filter((a) => a.status === statusFilter);
  const rows = useSearchFilter(byStatus, query);

  const confirmedCount = clinicAppointments.filter((a) => a.status === "Confirmed").length;
  const pendingCount = clinicAppointments.filter((a) => a.status === "Pending").length;

  const slots = getFreeSlots(form.doctorId, form.date, appointments, schedules);

  const openBooking = () => {
    setForm({
      patientId: patients[0]?._id ?? "",
      doctorId: doctors[0]?._id ?? "",
      date: demoDate(0),
      time: "",
      service: services[0],
    });
    setBookingOpen(true);
  };

  const handleBook = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result = bookAppointment(form);
    if (result === "booked") {
      setBookingOpen(false);
    } else if (result === "conflict") {
      showToast("error", "That time is already booked for this doctor.");
    } else {
      showToast("error", "Please complete all fields.");
    }
  };

  const confirmCancel = () => {
    if (!cancelTarget) return;
    updateAppointmentStatus(cancelTarget.id, "Cancelled", "Cancelled from front desk");
    showToast("info", `Cancelled ${cancelTarget.patientName}'s appointment.`);
    setCancelTarget(null);
  };

  return (
    <>
      <PageHeader
        title="Appointments"
        subtitle="Book, confirm and cancel patient appointments."
        icon={CalendarDays}
        action={
          <button
            type="button"
            onClick={openBooking}
            className="flex items-center gap-2 rounded-xl bg-mq-teal px-4 py-2.5 text-sm font-bold text-white hover:bg-mq-teal-dark"
          >
            <Plus size={16} /> New appointment
          </button>
        }
      />

      <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard title="Total appointments" value={String(clinicAppointments.length)} hint="All dates" icon={CalendarDays} />
        <StatCard title="Confirmed" value={String(confirmedCount)} hint="Scheduled" icon={CheckCircle2} tone="green" />
        <StatCard title="Pending" value={String(pendingCount)} hint="Needs attention" icon={Clock} tone="amber" />
      </div>

      <Card>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-bold text-mq-navy">Appointment schedule</h2>
            <p className="text-xs text-mq-muted">{clinicAppointments.length} appointments at this clinic</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as "All" | AppointmentStatus)}
              className="rounded-xl border border-mq-border px-3 py-2.5 text-sm outline-none"
            >
              {STATUS_FILTERS.map((status) => (
                <option key={status} value={status}>{status}</option>
              ))}
            </select>
            <SearchInput value={query} onChange={setQuery} placeholder="Search patient, doctor..." />
          </div>
        </div>

        <DataTable headers={["ID", "Time", "Patient", "Doctor", "Service", "Status", "Actions"]}>
          {rows.map((a) => (
            <tr key={a.id} className="hover:bg-mq-card-soft">
              <td className="px-4 py-3 font-semibold text-mq-teal-dark">{a.id.slice(-6)}</td>
              <td className="px-4 py-3">{formatTime12(a.time)}</td>
              <td className="px-4 py-3 font-semibold">{a.patientName}</td>
              <td className="px-4 py-3">{a.doctorName}</td>
              <td className="px-4 py-3 text-mq-muted">{a.service}</td>
              <td className="px-4 py-3">
                <StatusBadge value={a.status} />
              </td>
              <td className="px-4 py-3">
                <div className="flex gap-2">
                  {a.status === "Pending" && (
                    <button
                      type="button"
                      onClick={() => updateAppointmentStatus(a.id, "Confirmed")}
                      className="rounded-lg bg-mq-success-soft px-3 py-1.5 text-xs font-bold text-emerald-700"
                    >
                      Confirm
                    </button>
                  )}
                  {(a.status === "Pending" || a.status === "Confirmed") && (
                    <button
                      type="button"
                      onClick={() => setCancelTarget(a)}
                      className="rounded-lg bg-mq-danger-soft px-3 py-1.5 text-xs font-bold text-red-700"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </DataTable>
        {rows.length === 0 && <EmptyState title="Appointments" />}
      </Card>

      <Modal open={bookingOpen} title="New appointment" onClose={() => setBookingOpen(false)}>
        <form onSubmit={handleBook} className="space-y-4">
          <div>
            <label className={labelClass}>Patient</label>
            <select
              required
              value={form.patientId}
              onChange={(e) => setForm({ ...form, patientId: e.target.value })}
              className={inputClass}
            >
              {patients.map((p) => (
                <option key={p._id} value={p._id}>{p.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelClass}>Doctor</label>
            <select
              value={form.doctorId}
              onChange={(e) => setForm({ ...form, doctorId: e.target.value, time: "" })}
              className={inputClass}
            >
              {doctors.map((d) => (
                <option key={d._id} value={d._id}>{d.name}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Date</label>
              <input
                type="date"
                required
                min={demoDate(0)}
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value, time: "" })}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Time</label>
              <select
                required
                value={form.time}
                onChange={(e) => setForm({ ...form, time: e.target.value })}
                className={inputClass}
              >
                <option value="">Select time</option>
                {slots.map((time) => (
                  <option key={time} value={time}>{formatTime12(time)}</option>
                ))}
              </select>
              {slots.length === 0 && (
                <p className="mt-1 text-xs text-mq-muted">Is din doctor available nahi hai ya slots booked hain.</p>
              )}
            </div>
          </div>

          <div>
            <label className={labelClass}>Service</label>
            <select
              value={form.service}
              onChange={(e) => setForm({ ...form, service: e.target.value })}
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
              onClick={() => setBookingOpen(false)}
              className="flex-1 rounded-xl border border-mq-border py-3 text-sm font-semibold text-mq-charcoal hover:bg-mq-hover"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 rounded-xl bg-mq-teal py-3 text-sm font-bold text-white hover:bg-mq-teal-dark"
            >
              Book appointment
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={cancelTarget !== null}
        title="Cancel appointment?"
        message={
          cancelTarget
            ? `Cancel ${cancelTarget.patientName}'s appointment at ${formatTime12(cancelTarget.time)}?`
            : ""
        }
        confirmLabel="Yes, cancel"
        onConfirm={confirmCancel}
        onCancel={() => setCancelTarget(null)}
      />
    </>
  );
}