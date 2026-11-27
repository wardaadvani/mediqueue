import type { AppointmentStatus, DashboardStats, DepartmentStat, RevenuePoint, StatusSlice, TrendPoint } from "../types";
import { appointments, demoDate } from "./appointments";
import { clinics, DEFAULT_CLINIC_ID } from "./clinics";
import { invoices, insuranceClaims } from "./billing";
import { queueEntries } from "./queue";

const today = demoDate(0);
const todaysAppointments = appointments.filter((appointment) => appointment.date === today);
const mainClinicSlots = clinics.find((clinic) => clinic.id === DEFAULT_CLINIC_ID)?.totalSlots ?? 0;

export const dashboardStats: DashboardStats = {
  todaysAppointments: todaysAppointments.length,
  inQueue: queueEntries.filter((entry) => entry.status === "In Queue" || entry.status === "Next").length,
  completed: todaysAppointments.filter((appointment) => appointment.status === "Completed").length,
  capacityPercent: mainClinicSlots > 0 ? Math.round((todaysAppointments.length / mainClinicSlots) * 100) : 0,
  totalSlots: mainClinicSlots,
  booked: todaysAppointments.filter((a) => a.status === "Confirmed" || a.status === "Pending").length,
  inProgress: queueEntries.filter((entry) => entry.status === "In Consultation").length,
  appointmentsGrowth: 12,
  completedGrowth: 18,
};

export const weeklyVisits: TrendPoint[] = [
  { label: "Mon", value: 35 },
  { label: "Tue", value: 48 },
  { label: "Wed", value: 43 },
  { label: "Thu", value: 65 },
  { label: "Fri", value: 54 },
  { label: "Sat", value: 76 },
  { label: "Sun", value: 92 },
];

export const departmentStats: DepartmentStat[] = (() => {
  const byDepartment = new Map<string, DepartmentStat>();
  for (const appointment of appointments) {
    const row = byDepartment.get(appointment.specialty) ?? {
      department: appointment.specialty,
      appointments: 0,
      completed: 0,
      cancelled: 0,
    };
    row.appointments += 1;
    if (appointment.status === "Completed") row.completed += 1;
    if (appointment.status === "Cancelled" || appointment.status === "No Show") row.cancelled += 1;
    byDepartment.set(appointment.specialty, row);
  }
  return Array.from(byDepartment.values()).sort((a, b) => b.appointments - a.appointments);
})();

const statusOrder: AppointmentStatus[] = ["Pending", "Confirmed", "Checked In", "In Consultation", "Completed", "Cancelled", "No Show"];

export const appointmentStatusSlices: StatusSlice[] = statusOrder
  .map((status) => ({ name: status, value: appointments.filter((a) => a.status === status).length }))
  .filter((slice) => slice.value > 0);

export const revenueTrend: RevenuePoint[] = [-4, -3, -2, -1, 0].map((offset) => {
  const date = demoDate(offset);
  const revenue = invoices
    .filter((invoice) => invoice.date === date && invoice.status === "Paid")
    .reduce((total, invoice) => total + invoice.amount, 0);
  const claims = insuranceClaims.filter((claim) => claim.submittedOn === date).length;
  return { label: date.slice(5), revenue, claims };
});