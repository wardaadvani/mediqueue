import type { AssistantResponse } from "../types";

export const assistantGreeting =
  "Hello! I'm the MediQueue assistant. I can help with booking steps, queue status, clinic hours and billing questions. For medical advice or urgent concerns, please speak to a qualified doctor or call your local emergency number.";

export const quickPrompts: string[] = [
  "How do I book an appointment?",
  "What are the clinic hours?",
  "How does check-in work?",
  "How do I check an invoice?",
];

const fallbackReply =
  "I can help with appointments, check-in, clinic hours and billing. For medical questions, please speak to a doctor at the clinic.";

interface AssistantRule {
  keywords: string[];
  reply: string;
}

const rules: AssistantRule[] = [
  {
    keywords: ["emergency", "chest pain", "bleeding", "unconscious", "can't breathe", "cannot breathe"],
    reply: "If this is an emergency, please call your local emergency number or go to the nearest emergency department right away. I can't assess symptoms.",
  },
  {
    keywords: ["book", "appointment", "schedule a visit"],
    reply: "Go to Appointments and click New Appointment. Choose the patient, doctor, date and time, then save. Booked slots are blocked automatically.",
  },
  {
    keywords: ["queue", "check in", "check-in", "checkin", "walk in", "walk-in"],
    reply: "Patients who arrive are checked in from Queue & Check-In. Walk-ins can be added to the queue directly, and the queue updates live.",
  },
  {
    keywords: ["hours", "timing", "open", "closed"],
    reply: "Clinic hours are listed on the Clinics & Rooms page for each branch. Check that page for the latest opening times.",
  },
  {
    keywords: ["invoice", "bill", "billing", "payment", "insurance", "claim"],
    reply: "Invoices and insurance claims are in Billing & Insurance. You can filter by status and download any invoice from the table.",
  },
  {
    keywords: ["doctor", "availability", "available"],
    reply: "Doctor availability and working hours are on the Doctors and Schedules pages. Doctors on leave or in consultation are marked there.",
  },
];

export function getDemoReply(message: string): AssistantResponse {
  const text = message.toLowerCase();
  const matchedRule = rules.find((rule) => rule.keywords.some((keyword) => text.includes(keyword)));
  return { reply: matchedRule?.reply ?? fallbackReply, source: "demo" };
}