import type { DemoAccount } from "../types";

export const demoAccounts: DemoAccount[] = [
  { id: "acc-admin", name: "Admin User", email: "admin@mediqueue.demo", role: "admin", initials: "AU" },
  { id: "acc-reception", name: "Reception Desk", email: "reception@mediqueue.demo", role: "receptionist", initials: "RD" },
  { id: "acc-doctor", name: "Dr. Zain Abbas", email: "zain.abbas@mediqueue.demo", role: "doctor", initials: "ZA", doctorId: "doc-1" },
  { id: "acc-patient", name: "Ali Raza", email: "ali.raza@example.demo", role: "patient", initials: "AR", patientId: "pat-1" },
];

export const DEFAULT_ACCOUNT_ID = "acc-admin";