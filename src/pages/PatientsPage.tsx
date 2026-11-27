import { useEffect, useState, type FormEvent } from "react";
import { CheckCircle2, Plus, ShieldCheck, UserRound, Users } from "lucide-react";
import { Card } from "../components/common/Card";
import { DataTable } from "../components/common/DataTable";
import { EmptyState } from "../components/common/EmptyState";
import { Modal } from "../components/common/Modal";
import { PageHeader } from "../components/common/PageHeader";
import { SearchInput } from "../components/common/SearchInput";
import { StatCard } from "../components/common/StatCard";
import { StatusBadge } from "../components/common/StatusBadge";
import { useApp } from "../hooks/useApp";
import { useSearchFilter } from "../hooks/useSearchFilter";
import { api } from "../service/api.ts";
import { formatDate } from "../utils/dates";
import type { PatientStatus } from "../types";

interface ApiPatient {
  _id: string;
  name: string;
  age?: number;
  gender?: string;
  phone?: string;
  city?: string;
  insuranceProvider?: string;
  lastVisit?: string;
  totalVisits?: number;
  status: PatientStatus;
}

interface PatientForm {
  name: string;
  age: string;
  gender: "Male" | "Female" | "Other";
  phone: string;
  city: string;
  insuranceProvider: string;
}

const emptyForm: PatientForm = {
  name: "",
  age: "",
  gender: "Male",
  phone: "",
  city: "",
  insuranceProvider: "None",
};

const labelClass = "mb-1.5 block text-sm font-semibold text-mq-charcoal";
const inputClass = "w-full rounded-xl border border-mq-border px-4 py-3 text-sm outline-none focus:border-mq-teal";

export function PatientsPage() {
  const { showToast } = useApp();
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"All" | PatientStatus>("All");
  const [patients, setPatients] = useState<ApiPatient[]>([]);
  const [addOpen, setAddOpen] = useState(false);
  const [form, setForm] = useState<PatientForm>(emptyForm);
  const [saving, setSaving] = useState(false);

  const loadPatients = () => {
    api
      .get<ApiPatient[]>("/patients")
      .then(setPatients)
      .catch(() => showToast("error", "Patients load nahi hue. Server chal raha hai?"));
  };

  useEffect(() => {
    loadPatients();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const byStatus = statusFilter === "All" ? patients : patients.filter((p) => p.status === statusFilter);
  const rows = useSearchFilter(byStatus, query);

  const activeCount = patients.filter((p) => p.status === "Active").length;
  const insuredCount = patients.filter((p) => p.insuranceProvider && p.insuranceProvider !== "None").length;

  const handleAdd = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!form.name.trim()) {
      showToast("error", "Naam zaroori hai.");
      return;
    }

    setSaving(true);
    api
      .post("/patients", {
        name: form.name.trim(),
        age: form.age ? Number(form.age) : undefined,
        gender: form.gender,
        phone: form.phone.trim() || undefined,
        city: form.city.trim() || undefined,
        insuranceProvider: form.insuranceProvider,
      })
      .then(() => {
        showToast("success", "Patient add ho gaya.");
        setAddOpen(false);
        setForm(emptyForm);
        loadPatients();
      })
      .catch((err: Error) => showToast("error", err.message))
      .finally(() => setSaving(false));
  };

  return (
    <>
      <PageHeader
        title="Patients"
        subtitle="Patient records, contact details and visit history."
        icon={UserRound}
        action={
          <button
            type="button"
            onClick={() => setAddOpen(true)}
            className="flex items-center gap-2 rounded-xl bg-mq-teal px-4 py-2.5 text-sm font-bold text-white hover:bg-mq-teal-dark"
          >
            <Plus size={16} /> Add patient
          </button>
        }
      />

      <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard title="Total patients" value={String(patients.length)} hint="Registered" icon={Users} />
        <StatCard title="Active" value={String(activeCount)} hint="Recent visits" icon={CheckCircle2} tone="green" />
        <StatCard title="Insured" value={String(insuredCount)} hint="With a provider" icon={ShieldCheck} tone="blue" />
      </div>

      <Card>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-bold text-mq-navy">All patients</h2>
          <div className="flex flex-wrap gap-3">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as "All" | PatientStatus)}
              className="rounded-xl border border-mq-border px-3 py-2.5 text-sm outline-none"
            >
              <option value="All">All statuses</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
            <SearchInput value={query} onChange={setQuery} placeholder="Search name, phone, city..." />
          </div>
        </div>

        <DataTable headers={["ID", "Name", "Age", "Gender", "Phone", "City", "Insurance", "Last visit", "Visits", "Status"]}>
          {rows.map((p) => (
            <tr key={p._id} className="hover:bg-mq-card-soft">
              <td className="px-4 py-3 font-semibold text-mq-teal-dark">{p._id.slice(-6)}</td>
              <td className="px-4 py-3 font-semibold">{p.name}</td>
              <td className="px-4 py-3">{p.age ?? "—"}</td>
              <td className="px-4 py-3">{p.gender ?? "—"}</td>
              <td className="px-4 py-3">{p.phone ?? "—"}</td>
              <td className="px-4 py-3">{p.city ?? "—"}</td>
              <td className="px-4 py-3 text-mq-muted">{p.insuranceProvider ?? "None"}</td>
              <td className="px-4 py-3">{p.lastVisit ? formatDate(p.lastVisit.slice(0, 10)) : "—"}</td>
              <td className="px-4 py-3">{p.totalVisits ?? 0}</td>
              <td className="px-4 py-3">
                <StatusBadge value={p.status} />
              </td>
            </tr>
          ))}
        </DataTable>
        {rows.length === 0 && <EmptyState title="Patients" />}
      </Card>

      <Modal open={addOpen} title="Add new patient" onClose={() => setAddOpen(false)}>
        <form onSubmit={handleAdd} className="space-y-4">
          <div>
            <label className={labelClass}>Name</label>
            <input className={inputClass} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Age</label>
              <input type="number" min={0} className={inputClass} value={form.age} onChange={(e) => setForm({ ...form, age: e.target.value })} />
            </div>
            <div>
              <label className={labelClass}>Gender</label>
              <select className={inputClass} value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value as PatientForm["gender"] })}>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>
          <div>
            <label className={labelClass}>Phone</label>
            <input className={inputClass} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </div>
          <div>
            <label className={labelClass}>City</label>
            <input className={inputClass} value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
          </div>
          <div>
            <label className={labelClass}>Insurance provider</label>
            <select className={inputClass} value={form.insuranceProvider} onChange={(e) => setForm({ ...form, insuranceProvider: e.target.value })}>
              <option value="None">None</option>
              <option value="Shield Health">Shield Health</option>
              <option value="CarePlus Insurance">CarePlus Insurance</option>
              <option value="Medi Secure">Medi Secure</option>
            </select>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setAddOpen(false)} className="flex-1 rounded-xl border border-mq-border py-3 text-sm font-semibold text-mq-charcoal hover:bg-mq-hover">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="flex-1 rounded-xl bg-mq-teal py-3 text-sm font-bold text-white hover:bg-mq-teal-dark disabled:opacity-50">
              {saving ? "Saving..." : "Save patient"}
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
}