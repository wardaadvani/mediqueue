import type { AppSettings } from "../types";

export const defaultSettings: AppSettings = {
  clinic: {
    clinicName: "MediQueue Main Clinic",
    contactEmail: "support@mediqueue.demo",
    contactPhone: "+92 42 0000 1000",
    defaultSlotMinutes: 20,
    timezone: "Asia/Karachi",
    language: "English",
  },
  notifications: {
    emailAlerts: true,
    smsReminders: true,
    queueAlerts: true,
    billingAlerts: true,
    reminderHoursBefore: 2,
  },
};