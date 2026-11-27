import type { Appointment, AppointmentStatus, VisitNote } from "../types";
import { doctors } from "./doctors";
import { patients } from "./patients";

// Fictional demo appointments. Not real database data.
// Dates are relative to the day the app runs, so "today" always has data.

/** Returns a YYYY-MM-DD date string, offset by a number of days from today (local time). */
export function demoDate(offsetDays: number): string {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/** Services offered when booking an appointment. */
export const services: string[] = [
  "General Consultation",
  "Routine Check-up",
  "Follow-up",
  "Cardiology Consultation",
  "Cardiology Follow-up",
  "Diabetes Review",
  "Pediatric Consultation",
  "Pediatric Care",
  "Orthopedic Consultation",
  "Orthopedic Review",
  "Skin Consultation",
  "ENT Consultation",
  "Gynecology Consultation",
];

const patientById = new Map(patients.map((patient) => [patient.id, patient]));
const doctorById = new Map(doctors.map((doctor) => [doctor.id, doctor]));

interface AppointmentSeed {
  id: string;
  patientId: string;
  doctorId: string;
  dayOffset: number;
  time: string;
  service: string;
  status: AppointmentStatus;
  cancelReason?: string;
}

function buildAppointment(seed: AppointmentSeed): Appointment {
  const patient = patientById.get(seed.patientId);
  const doctor = doctorById.get(seed.doctorId);

  if (!patient || !doctor) {
    throw new Error(`Invalid demo data reference in appointment ${seed.id}`);
  }

  return {
    id: seed.id,
    patientId: patient.id,
    patientName: patient.name,
    doctorId: doctor.id,
    doctorName: doctor.name,
    specialty: doctor.specialty,
    clinicId: doctor.clinicId,
    date: demoDate(seed.dayOffset),
    time: seed.time,
    service: seed.service,
    status: seed.status,
    cancelReason: seed.cancelReason,
    createdAt: `${demoDate(seed.dayOffset - 3)}T09:00:00`,
  };
}

const appointmentSeeds: AppointmentSeed[] = [
  // ---------- Today ----------
  { id: "apt-1", patientId: "pat-5", doctorId: "doc-5", dayOffset: 0, time: "09:00", service: "General Consultation", status: "Confirmed" },
  { id: "apt-2", patientId: "pat-6", doctorId: "doc-1", dayOffset: 0, time: "09:30", service: "Cardiology Follow-up", status: "Confirmed" },
  { id: "apt-3", patientId: "pat-7", doctorId: "doc-4", dayOffset: 0, time: "10:00", service: "Pediatric Consultation", status: "Checked In" },
  { id: "apt-4", patientId: "pat-8", doctorId: "doc-3", dayOffset: 0, time: "10:30", service: "Orthopedic Review", status: "Pending" },
  { id: "apt-5", patientId: "pat-1", doctorId: "doc-5", dayOffset: 0, time: "09:30", service: "General Consultation", status: "Checked In" },
  { id: "apt-6", patientId: "pat-2", doctorId: "doc-2", dayOffset: 0, time: "09:00", service: "Follow-up", status: "Checked In" },
  { id: "apt-7", patientId: "pat-3", doctorId: "doc-2", dayOffset: 0, time: "09:20", service: "Diabetes Review", status: "Checked In" },
  { id: "apt-8", patientId: "pat-4", doctorId: "doc-4", dayOffset: 0, time: "09:20", service: "Pediatric Care", status: "Checked In" },
  { id: "apt-9", patientId: "pat-12", doctorId: "doc-1", dayOffset: 0, time: "09:00", service: "Cardiology Consultation", status: "In Consultation" },
  { id: "apt-10", patientId: "pat-10", doctorId: "doc-1", dayOffset: 0, time: "11:00", service: "Cardiology Consultation", status: "Confirmed" },
  { id: "apt-11", patientId: "pat-9", doctorId: "doc-3", dayOffset: 0, time: "11:00", service: "Orthopedic Consultation", status: "Confirmed" },
  { id: "apt-12", patientId: "pat-9", doctorId: "doc-2", dayOffset: 0, time: "09:40", service: "Routine Check-up", status: "Completed" },

  // ---------- Past ----------
  { id: "apt-20", patientId: "pat-1", doctorId: "doc-1", dayOffset: -1, time: "10:00", service: "Cardiology Consultation", status: "Completed" },
  { id: "apt-21", patientId: "pat-2", doctorId: "doc-2", dayOffset: -1, time: "09:40", service: "Routine Check-up", status: "Completed" },
  { id: "apt-22", patientId: "pat-4", doctorId: "doc-4", dayOffset: -1, time: "10:20", service: "Pediatric Care", status: "Completed" },
  { id: "apt-23", patientId: "pat-10", doctorId: "doc-3", dayOffset: -2, time: "11:00", service: "Orthopedic Review", status: "Completed" },
  { id: "apt-24", patientId: "pat-3", doctorId: "doc-2", dayOffset: -2, time: "10:00", service: "Diabetes Review", status: "Cancelled", cancelReason: "Patient requested cancellation" },
  { id: "apt-25", patientId: "pat-8", doctorId: "doc-5", dayOffset: -3, time: "12:00", service: "General Consultation", status: "No Show" },
  { id: "apt-26", patientId: "pat-12", doctorId: "doc-1", dayOffset: -3, time: "10:30", service: "Cardiology Follow-up", status: "Completed" },
  { id: "apt-27", patientId: "pat-9", doctorId: "doc-6", dayOffset: -4, time: "11:00", service: "Skin Consultation", status: "Completed" },

  // ---------- Upcoming ----------
  { id: "apt-30", patientId: "pat-2", doctorId: "doc-2", dayOffset: 1, time: "10:00", service: "Follow-up", status: "Confirmed" },
  { id: "apt-31", patientId: "pat-1", doctorId: "doc-1", dayOffset: 1, time: "11:00", service: "Cardiology Follow-up", status: "Confirmed" },
  { id: "apt-32", patientId: "pat-4", doctorId: "doc-4", dayOffset: 2, time: "09:40", service: "Pediatric Care", status: "Pending" },
  { id: "apt-33", patientId: "pat-10", doctorId: "doc-3", dayOffset: 2, time: "10:00", service: "Orthopedic Review", status: "Confirmed" },
  { id: "apt-34", patientId: "pat-9", doctorId: "doc-6", dayOffset: 3, time: "10:30", service: "Skin Consultation", status: "Pending" },
  { id: "apt-35", patientId: "pat-6", doctorId: "doc-5", dayOffset: 3, time: "11:00", service: "Routine Check-up", status: "Confirmed" },
  { id: "apt-36", patientId: "pat-3", doctorId: "doc-2", dayOffset: 4, time: "09:00", service: "Diabetes Review", status: "Confirmed" },
  { id: "apt-37", patientId: "pat-5", doctorId: "doc-8", dayOffset: 5, time: "11:00", service: "Gynecology Consultation", status: "Pending" },
  { id: "apt-38", patientId: "pat-7", doctorId: "doc-4", dayOffset: 5, time: "10:00", service: "Pediatric Consultation", status: "Confirmed" },
];

export const appointments: Appointment[] = appointmentSeeds.map(buildAppointment);

/** Basic NON-clinical visit notes (no diagnosis, medication or treatment information). */
export const visitNotes: VisitNote[] = [
  {
    id: "note-1",
    appointmentId: "apt-5",
    authorName: "Reception Desk",
    authorRole: "receptionist",
    text: "Patient arrived early and is waiting in the main waiting area.",
    createdAt: `${demoDate(0)}T09:10:00`,
  },
  {
    id: "note-2",
    appointmentId: "apt-6",
    authorName: "Reception Desk",
    authorRole: "receptionist",
    text: "Insurance card shown at the desk. Billing team informed.",
    createdAt: `${demoDate(0)}T08:55:00`,
  },
  {
    id: "note-3",
    appointmentId: "apt-20",
    authorName: "Dr. Zain Abbas",
    authorRole: "doctor",
    text: "Visit completed. Patient asked to book the next follow-up with reception.",
    createdAt: `${demoDate(-1)}T10:25:00`,
  },
  {
    id: "note-4",
    appointmentId: "apt-25",
    authorName: "Reception Desk",
    authorRole: "receptionist",
    text: "Patient did not arrive. Called twice with no answer.",
    createdAt: `${demoDate(-3)}T12:30:00`,
  },
];