import type { Invoice, InsuranceClaim } from "../types";
import { demoDate } from "./appointments";

// Fictional demo billing and insurance data. Not real invoices or policies.
// Invoice amounts equal the sum of their items.

export const invoices: Invoice[] = [
  { id: "inv-1", patientId: "pat-1", patientName: "Ali Raza", appointmentId: "apt-5", date: demoDate(0), items: [{ description: "General Consultation", amount: 2000 }], amount: 2000, status: "Paid", paymentMethod: "Insurance" },
  { id: "inv-2", patientId: "pat-12", patientName: "Omar Farooqi", appointmentId: "apt-9", date: demoDate(0), items: [{ description: "Cardiology Consultation", amount: 4000 }, { description: "ECG", amount: 1200 }], amount: 5200, status: "Pending", paymentMethod: "Insurance" },
  { id: "inv-3", patientId: "pat-9", patientName: "Zainab Tariq", appointmentId: "apt-12", date: demoDate(0), items: [{ description: "Routine Check-up", amount: 3000 }], amount: 3000, status: "Paid", paymentMethod: "Cash" },
  { id: "inv-4", patientId: "pat-2", patientName: "Sara Khan", appointmentId: "apt-21", date: demoDate(-1), items: [{ description: "Routine Check-up", amount: 3000 }], amount: 3000, status: "Paid", paymentMethod: "Online" },
  { id: "inv-5", patientId: "pat-10", patientName: "Imran Sheikh", appointmentId: "apt-23", date: demoDate(-2), items: [{ description: "Orthopedic Review", amount: 3500 }], amount: 3500, status: "Overdue", paymentMethod: "Insurance" },
  { id: "inv-6", patientId: "pat-3", patientName: "Ahmed Malik", appointmentId: "apt-24", date: demoDate(-2), items: [{ description: "Booking deposit", amount: 1000 }], amount: 1000, status: "Refunded", paymentMethod: "Card" },
  { id: "inv-7", patientId: "pat-4", patientName: "Ayesha Noor", appointmentId: "apt-22", date: demoDate(-1), items: [{ description: "Pediatric Care", amount: 2500 }], amount: 2500, status: "Paid", paymentMethod: "Insurance" },
  { id: "inv-8", patientId: "pat-5", patientName: "Fatima Iqbal", appointmentId: "apt-1", date: demoDate(0), items: [{ description: "General Consultation", amount: 2000 }], amount: 2000, status: "Pending", paymentMethod: "Cash" },
];

export const insuranceClaims: InsuranceClaim[] = [
  { id: "claim-1", patientId: "pat-12", patientName: "Omar Farooqi", provider: "CarePlus Insurance", policyNumber: "CP-DEMO-0012", invoiceId: "inv-2", amount: 5200, status: "Submitted", submittedOn: demoDate(-1) },
  { id: "claim-2", patientId: "pat-10", patientName: "Imran Sheikh", provider: "Medi Secure", policyNumber: "MS-DEMO-0010", invoiceId: "inv-5", amount: 3500, status: "In Review", submittedOn: demoDate(-2) },
  { id: "claim-3", patientId: "pat-1", patientName: "Ali Raza", provider: "Shield Health", policyNumber: "SH-DEMO-0001", invoiceId: "inv-1", amount: 2000, status: "Approved", submittedOn: demoDate(-3) },
  { id: "claim-4", patientId: "pat-4", patientName: "Ayesha Noor", provider: "Shield Health", policyNumber: "SH-DEMO-0004", invoiceId: "inv-7", amount: 2500, status: "Rejected", submittedOn: demoDate(-4) },
];

export const outstandingAmount: number = invoices
  .filter((invoice) => invoice.status === "Pending" || invoice.status === "Overdue")
  .reduce((total, invoice) => total + invoice.amount, 0);