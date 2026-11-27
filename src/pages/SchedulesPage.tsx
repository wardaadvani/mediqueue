import { useEffect, useState, type FormEvent } from "react";
import { CalendarCheck, Pencil, Plus, Trash2 } from "lucide-react";
import { Card } from "../components/common/Card";
import { ConfirmDialog } from "../components/common/ConfirmDialog";
import { Modal } from "../components/common/Modal";
import { PageHeader } from "../components/common/PageHeader";
import { useApp } from "../hooks/useApp";
import { api } from "../service/api.ts";
import { formatTime12 } from "../utils/dates";
import { slotMinuteOptions } from "../data/schedules";
import type { Weekday } from "../types";

const weekdays: Weekday[] = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

const labelClass = "mb-1.5 block text-sm font-semibold text-mq-charcoal";
const inputClass = "w-full rounded-xl border border-mq-border px-4 py-3 text-sm outline-none focus:border-mq-teal";

interface ApiSchedule {
  _id: string;
  day: Weekday;
  startTime: string;
  endTime: string;
  slotMinutes: number;
  maxPatients: number;
  isActive: boolean;
  doctor: { _id: string; name: string } | string;
}

interface ApiDoctor {
  _id: string;
  name: string;
}

interface ScheduleForm {
  doctor: string;
  day: Weekday;
  startTime: string;
  endTime: string;
  slotMinutes: number;
  maxPatients: number;
}

const emptyForm: ScheduleForm = {
  doctor: "",
  day: "Monday",
  startTime: "09:00",
  endTime: "17:00",
  slotMinutes: 20,
  maxPatients: 20,
};

function doctorId(d: ApiSchedule["doctor"]) {
  return typeof d === "string" ? d : d._id;
}

function doctorName(d: ApiSchedule["doctor"]) {
  return typeof d === "string" ? "" : d.name;
}

export function SchedulesPage() {
  const { clinicId, showToast } = useApp();
  const [doctorFilter, setDoctorFilter] = useState<string>("all");
  const [doctors, setDoctors] = useState<ApiDoctor[]>([]);
  const [schedules, setSchedules] = useState<ApiSchedule[]>([]);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ApiSchedule | null>(null);
  const [form, setForm] = useState<ScheduleForm>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ApiSchedule | null>(null);

  const loadSchedules = () => {
    const query = doctorFilter === "all" ? "" : `?doctorId=${doctorFilter}`;
    api
      .get<ApiSchedule[]>(`/schedules${query}`)
      .then(setSchedules)
      .catch(() => showToast("error", "Schedules load nahi hue."));
  };

  useEffect(() => {
    api
      .get<ApiDoctor[]>(`/doctors?clinicId=${clinicId}`)
      .then(setDoctors)
      .catch(() => showToast("error", "Doctors load nahi hue."));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clinicId]);

  useEffect(() => {
    loadSchedules();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [doctorFilter]);

  const openAdd = () => {
    setEditing(null);
    setForm({ ...emptyForm, doctor: doctors[0]?._id ?? "" });
    setModalOpen(true);
  };

  const openEdit = (s: ApiSchedule) => {
    setEditing(s);
    setForm({
      doctor: doctorId(s.doctor),
      day: s.day,
      startTime: s.startTime,
      endTime: s.endTime,
      slotMinutes: s.slotMinutes,
      maxPatients: s.maxPatients,
    });
    setModalOpen(true);
  };

  const handleSave = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (form.startTime >= form.endTime) {
      showToast("error", "Start time end time se pehle hona chahiye.");
      return;
    }

    setSaving(true);
    const request = editing
      ? api.patch(`/schedules/${editing._id}`, {
          day: form.day,
          startTime: form.startTime,
          endTime: form.endTime,
          slotMinutes: form.slotMinutes,
          maxPatients: form.maxPatients,
        })
      : api.post("/schedules", form);

    request
      .then(() => {
        showToast("success", editing ? "Schedule update ho gaya." : "Schedule add ho gaya.");
        setModalOpen(false);
        loadSchedules();
      })
      .catch((err: Error) => showToast("error", err.message))
      .finally(() => setSaving(false));
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    api
      .delete(`/schedules/${deleteTarget._id}`)
      .then(() => {
        showToast("success", "Schedule delete ho gaya.");
        loadSchedules();
      })
      .catch((err: Error) => showToast("error", err.message))
      .finally(() => setDeleteTarget(null));
  };

  return (
    <>
      <PageHeader
        title="Schedules"
        subtitle="Weekly working hours and slot settings for each doctor."
        icon={CalendarCheck}
        action={
          <div className="flex flex-wrap gap-3">
            <select
              value={doctorFilter}
              onChange={(e) => setDoctorFilter(e.target.value)}
              className="rounded-xl border border-mq-border px-3 py-2.5 text-sm outline-none"
            >
              <option value="all">All doctors</option>
              {doctors.map((d) => (
                <option key={d._id} value={d._id}>{d.name}</option>
              ))}
            </select>
            <button
              type="button"
              onClick={openAdd}
              className="flex items-center gap-2 rounded-xl bg-mq-teal px-4 py-2.5 text-sm font-bold text-white hover:bg-mq-teal-dark"
            >
              <Plus size={16} /> Add schedule
            </button>
          </div>
        }
      />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        {weekdays.map((day) => {
          const daySchedules = schedules.filter((s) => s.day === day);
          return (
            <Card key={day}>
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-mq-navy">{day}</h3>
                <span className="text-xs text-mq-muted">{daySchedules.length} entries</span>
              </div>
              <div className="mt-3 space-y-3">
                {daySchedules.length === 0 && <p className="text-sm text-mq-muted">No doctors scheduled.</p>}
                {daySchedules.map((s) => (
                  <div key={s._id} className="rounded-xl bg-mq-card-soft p-3">
                    <p className="text-sm font-semibold">{doctorName(s.doctor)}</p>
                    <p className="text-xs text-mq-teal-dark">
                      {formatTime12(s.startTime)} – {formatTime12(s.endTime)}
                    </p>
                    <p className="text-xs text-mq-muted">
                      {s.slotMinutes} min slots · up to {s.maxPatients} patients
                    </p>
                    <div className="mt-2 flex gap-2">
                      <button
                        type="button"
                        onClick={() => openEdit(s)}
                        className="flex items-center gap-1 rounded-lg bg-mq-teal-soft px-2.5 py-1.5 text-xs font-bold text-mq-teal-dark"
                      >
                        <Pencil size={12} /> Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(s)}
                        className="flex items-center gap-1 rounded-lg bg-mq-danger-soft px-2.5 py-1.5 text-xs font-bold text-red-700"
                      >
                        <Trash2 size={12} /> Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          );
        })}
      </div>

      <Modal open={modalOpen} title={editing ? "Edit schedule" : "Add schedule"} onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSave} className="space-y-4">
          {!editing && (
            <div>
              <label className={labelClass}>Doctor</label>
              <select
                required
                value={form.doctor}
                onChange={(e) => setForm({ ...form, doctor: e.target.value })}
                className={inputClass}
              >
                {doctors.map((d) => (
                  <option key={d._id} value={d._id}>{d.name}</option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className={labelClass}>Day</label>
            <select
              value={form.day}
              onChange={(e) => setForm({ ...form, day: e.target.value as Weekday })}
              className={inputClass}
            >
              {weekdays.map((day) => (
                <option key={day} value={day}>{day}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Start time</label>
              <input
                type="time"
                required
                value={form.startTime}
                onChange={(e) => setForm({ ...form, startTime: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>End time</label>
              <input
                type="time"
                required
                value={form.endTime}
                onChange={(e) => setForm({ ...form, endTime: e.target.value })}
                className={inputClass}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Slot length</label>
              <select
                value={form.slotMinutes}
                onChange={(e) => setForm({ ...form, slotMinutes: Number(e.target.value) })}
                className={inputClass}
              >
                {slotMinuteOptions.map((m) => (
                  <option key={m} value={m}>{m} minutes</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelClass}>Max patients</label>
              <input
                type="number"
                min={1}
                required
                value={form.maxPatients}
                onChange={(e) => setForm({ ...form, maxPatients: Number(e.target.value) })}
                className={inputClass}
              />
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="flex-1 rounded-xl border border-mq-border py-3 text-sm font-semibold text-mq-charcoal hover:bg-mq-hover"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 rounded-xl bg-mq-teal py-3 text-sm font-bold text-white hover:bg-mq-teal-dark disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save"}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete schedule?"
        message={deleteTarget ? `${doctorName(deleteTarget.doctor)} ka ${deleteTarget.day} schedule delete hoga.` : ""}
        confirmLabel="Yes, delete"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </>
  );
}