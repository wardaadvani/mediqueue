import type { Appointment, Doctor, QueueEntry } from "../types";
import { demoDate } from "../data/appointments";
import { invoices } from "../data/billing";
import { formatCurrency } from "./formatters";
import { formatTime12 } from "./dates";

export interface AppSnapshot {
  appointments: Appointment[];
  queue: QueueEntry[];
  doctors: Doctor[];
}

const includesAny = (text: string, words: string[]) => words.some((w) => text.includes(w));

/** Answers questions using the live app data. Returns null if the question is not about app data. */
export function answerFromAppData(question: string, data: AppSnapshot): string | null {
  const text = question.toLowerCase();
  const today = demoDate(0);

  if (includesAny(text, ["queue", "kitne log", "wait", "انتظار", "کیو"])) {
    const waiting = data.queue.filter((q) => q.status === "In Queue" || q.status === "Next");
    if (waiting.length === 0) return "Abhi queue mein koi patient nahi hai.";
    const list = waiting.map((q) => `${q.token} ${q.patientName} (${q.status})`).join(", ");
    return `Queue mein ${waiting.length} patient hain: ${list}.`;
  }

  if (includesAny(text, ["appointment", "booking", "aaj", "today"]) && !includesAny(text, ["doctor"])) {
    const todays = data.appointments
      .filter((a) => a.date === today && a.status !== "Cancelled")
      .sort((a, b) => a.time.localeCompare(b.time));
    if (todays.length === 0) return "Aaj ke liye koi appointment nahi hai.";
    const list = todays
      .slice(0, 5)
      .map((a) => `${formatTime12(a.time)} ${a.patientName} (${a.doctorName})`)
      .join(", ");
    return `Aaj ${todays.length} appointments hain. Pehli 5: ${list}.`;
  }

  if (includesAny(text, ["doctor", "daktar", "ڈاکٹر"])) {
    const busy = data.doctors.filter((d) => d.status === "Available").map((d) => d.name);
    return `Abhi available doctors: ${busy.join(", ") || "koi nahi"}.`;
  }

  if (includesAny(text, ["invoice", "bill", "payment", "paisa", "outstanding"])) {
    const due = invoices.filter((i) => i.status === "Pending" || i.status === "Overdue");
    const total = due.reduce((sum, i) => sum + i.amount, 0);
    return `${due.length} invoices abhi unpaid hain, kul ${formatCurrency(total)}.`;
  }

  return null;
}