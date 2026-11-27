import { createContext } from "react";
import type {
  AppNotification,
  Appointment,
  AppointmentStatus,
  AppSettings,
  BookingFormValues,
  DemoAccount,
  QueueEntry,
  QueueStatus,
  Role,
  ToastMessage,
  ToastType,
} from "../types";

/** Result of trying to book an appointment. */
export type BookingResult = "booked" | "conflict" | "invalid";

export interface QueueOptions {
  appointmentId?: string;
  isWalkIn?: boolean;
}

export interface AppContextValue {
  // Demo role switching
  accounts: DemoAccount[];
  currentAccount: DemoAccount;
  role: Role;
  switchAccount: (accountId: string) => void;

  // Clinic selection (header dropdown)
  clinicId: string;
  setClinicId: (clinicId: string) => void;

  // Appointments
  appointments: Appointment[];
  bookAppointment: (values: BookingFormValues) => BookingResult;
  updateAppointmentStatus: (id: string, status: AppointmentStatus, cancelReason?: string) => void;

  // Live queue
  queue: QueueEntry[];
  addToQueue: (patientId: string, doctorId: string, service: string, options?: QueueOptions) => void;
  updateQueueStatus: (id: string, status: QueueStatus) => void;

  // Notifications
  notifications: AppNotification[];
  unreadCount: number;
  markAllNotificationsRead: () => void;

  // Settings
  settings: AppSettings;
  updateSettings: (settings: AppSettings) => void;

  // Toasts
  toasts: ToastMessage[];
  showToast: (type: ToastType, message: string) => void;
  dismissToast: (id: string) => void;
}

export const AppContext = createContext<AppContextValue | null>(null);