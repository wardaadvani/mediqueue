import type { QueueEntry } from "../types";
import { demoDate } from "./appointments";

// Fictional demo queue for today. Not real database data.

const today = demoDate(0);

export const queueEntries: QueueEntry[] = [
  { id: "q-102", token: "Q-102", patientId: "pat-9", patientName: "Zainab Tariq", doctorId: "doc-2", appointmentId: "apt-12", service: "Routine Check-up", status: "Completed", waitMinutes: 0, checkedInAt: `${today}T09:25:00`, isWalkIn: false },
  { id: "q-103", token: "Q-103", patientId: "pat-12", patientName: "Omar Farooqi", doctorId: "doc-1", appointmentId: "apt-9", service: "Cardiology Consultation", status: "In Consultation", waitMinutes: 0, checkedInAt: `${today}T08:50:00`, isWalkIn: false },
  { id: "q-104", token: "Q-104", patientId: "pat-1", patientName: "Ali Raza", doctorId: "doc-5", appointmentId: "apt-5", service: "General Consultation", status: "Next", waitMinutes: 5, checkedInAt: `${today}T09:10:00`, isWalkIn: false },
  { id: "q-105", token: "Q-105", patientId: "pat-2", patientName: "Sara Khan", doctorId: "doc-2", appointmentId: "apt-6", service: "Follow-up", status: "In Queue", waitMinutes: 12, checkedInAt: `${today}T09:15:00`, isWalkIn: false },
  { id: "q-106", token: "Q-106", patientId: "pat-3", patientName: "Ahmed Malik", doctorId: "doc-2", appointmentId: "apt-7", service: "Diabetes Review", status: "In Queue", waitMinutes: 18, checkedInAt: `${today}T09:18:00`, isWalkIn: false },
  { id: "q-107", token: "Q-107", patientId: "pat-4", patientName: "Ayesha Noor", doctorId: "doc-4", appointmentId: "apt-8", service: "Pediatric Care", status: "In Queue", waitMinutes: 25, checkedInAt: `${today}T09:20:00`, isWalkIn: false },
  { id: "q-108", token: "Q-108", patientId: "pat-7", patientName: "Nimra Bashir", doctorId: "doc-4", appointmentId: "apt-3", service: "Pediatric Consultation", status: "In Queue", waitMinutes: 30, checkedInAt: `${today}T09:45:00`, isWalkIn: false },
  { id: "q-109", token: "Q-109", patientId: "pat-10", patientName: "Imran Sheikh", doctorId: "doc-5", service: "General Consultation", status: "In Queue", waitMinutes: 35, checkedInAt: `${today}T09:50:00`, isWalkIn: true },
];

/** Highest token number already used. New check-ins continue from this number + 1. */
export const LAST_TOKEN_NUMBER = 109;