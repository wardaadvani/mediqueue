import type { AppNotification } from "../types";
import { demoDate } from "./appointments";

export const notifications: AppNotification[] = [
  { id: "ntf-1", type: "appointment", title: "Appointment confirmed", message: "Ali Raza – 11:00 AM with Dr. Zain Abbas", createdAt: `${demoDate(0)}T08:58:00`, read: false },
  { id: "ntf-2", type: "reminder", title: "Appointment reminder sent", message: "Sara Khan – 02:00 PM", createdAt: `${demoDate(0)}T08:50:00`, read: false },
  { id: "ntf-3", type: "queue", title: "Queue updated", message: "3 new patients checked in", createdAt: `${demoDate(0)}T08:40:00`, read: true },
  { id: "ntf-4", type: "billing", title: "Payment overdue", message: "Imran Sheikh – invoice INV-5 is overdue", createdAt: `${demoDate(-1)}T16:00:00`, read: true },
  { id: "ntf-5", type: "system", title: "Clinic hours updated", message: "West Clinic is closed today", createdAt: `${demoDate(-1)}T10:00:00`, read: true },
];

export const unreadNotificationCount: number = notifications.filter((n) => !n.read).length;