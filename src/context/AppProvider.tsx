import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import type {
  AppNotification,
  Appointment,
  AppointmentStatus,
  AppSettings,
  BookingFormValues,
  QueueEntry,
  QueueStatus,
  ToastMessage,
  ToastType,
} from "../types";
import { AppContext, type AppContextValue, type BookingResult, type QueueOptions } from "./app-context";
import { notifications as seedNotifications } from "../data/notifications";
import { defaultSettings } from "../data/settings";
import { demoAccounts, DEFAULT_ACCOUNT_ID } from "../data/accounts";
import { loadValue, saveValue } from "../utils/storage";
import { api } from "../service/api.ts";

const TOAST_DURATION_MS = 3500;

function createId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

// ---------- Backend shapes ----------

interface ApiAppointment {
  _id: string;
  clinicId: string;
  date: string;
  time: string;
  service: string;
  status: AppointmentStatus;
  cancelReason?: string;
  createdAt?: string;
  patient: { _id: string; name: string } | string;
  doctor: { _id: string; name: string; specialty: string } | string;
}

interface ApiQueueEntry {
  _id: string;
  token: string;
  service?: string;
  status: QueueStatus;
  checkedInAt?: string;
  isWalkIn?: boolean;
  appointment?: string;
  patient: { _id: string; name: string } | string;
  doctor: { _id: string; name: string } | string;
}

function toAppointment(a: ApiAppointment): Appointment {
  const patient = typeof a.patient === "string" ? null : a.patient;
  const doctor = typeof a.doctor === "string" ? null : a.doctor;
  return {
    id: a._id,
    patientId: patient?._id ?? String(a.patient),
    patientName: patient?.name ?? "",
    doctorId: doctor?._id ?? String(a.doctor),
    doctorName: doctor?.name ?? "",
    specialty: doctor?.specialty ?? "",
    clinicId: a.clinicId,
    date: a.date,
    time: a.time,
    service: a.service,
    status: a.status,
    cancelReason: a.cancelReason,
    createdAt: a.createdAt ?? new Date().toISOString(),
  };
}

function toQueueEntry(q: ApiQueueEntry): QueueEntry {
  const patient = typeof q.patient === "string" ? null : q.patient;
  const doctor = typeof q.doctor === "string" ? null : q.doctor;
  return {
    id: q._id,
    token: q.token,
    patientId: patient?._id ?? String(q.patient),
    patientName: patient?.name ?? "",
    doctorId: doctor?._id ?? String(q.doctor),
    appointmentId: q.appointment,
    service: q.service ?? "",
    status: q.status,
    waitMinutes: 0,
    checkedInAt: q.checkedInAt ?? new Date().toISOString(),
    isWalkIn: q.isWalkIn ?? false,
  };
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [accountId, setAccountId] = useState<string>(() => loadValue("account", DEFAULT_ACCOUNT_ID));
  const [clinicId, setClinicIdState] = useState<string>(() => loadValue("clinic", "clinic-main"));
  const [settings, setSettings] = useState<AppSettings>(() => loadValue("settings", defaultSettings));

  // Appointments and queue come from the backend.
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [queue, setQueue] = useState<QueueEntry[]>([]);

  const [notifications, setNotifications] = useState<AppNotification[]>(seedNotifications);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const currentAccount = demoAccounts.find((account) => account.id === accountId) ?? demoAccounts[0];

  useEffect(() => {
    saveValue("account", currentAccount.id);
  }, [currentAccount.id]);

  useEffect(() => {
    saveValue("clinic", clinicId);
  }, [clinicId]);

  useEffect(() => {
    saveValue("settings", settings);
  }, [settings]);

  // ---------- Role & clinic ----------

  const switchAccount = useCallback((id: string) => {
    if (demoAccounts.some((account) => account.id === id)) {
      setAccountId(id);
    }
  }, []);

  const setClinicId = useCallback((id: string) => setClinicIdState(id), []);

  // ---------- Toasts ----------

  const dismissToast = useCallback((id: string) => {
    setToasts((previous) => previous.filter((toast) => toast.id !== id));
  }, []);

  const showToast = useCallback(
    (type: ToastType, message: string) => {
      const id = createId("toast");
      setToasts((previous) => [...previous, { id, type, message }]);
      window.setTimeout(() => dismissToast(id), TOAST_DURATION_MS);
    },
    [dismissToast],
  );

  // ---------- Appointments (backend) ----------

  const loadAppointments = useCallback(() => {
    api
      .get<ApiAppointment[]>(`/appointments?clinicId=${clinicId}`)
      .then((items) => setAppointments(items.map(toAppointment)))
      .catch(() => showToast("error", "Backend se appointments load nahi hui. Server chal raha hai?"));
  }, [clinicId, showToast]);

  useEffect(() => {
    loadAppointments();
  }, [loadAppointments]);

  const bookAppointment = useCallback(
    (values: BookingFormValues): BookingResult => {
      if (!values.patientId || !values.doctorId || !values.date || !values.time || !values.service) {
        return "invalid";
      }

      api
        .post("/appointments", {
          patient: values.patientId,
          doctor: values.doctorId,
          clinicId,
          date: values.date,
          time: values.time,
          service: values.service,
        })
        .then(() => {
          showToast("success", "Appointment booked.");
          loadAppointments();
        })
        .catch((err: Error) => showToast("error", err.message));

      return "booked";
    },
    [clinicId, loadAppointments, showToast],
  );

  const updateAppointmentStatus = useCallback(
    (id: string, status: AppointmentStatus, cancelReason?: string) => {
      // Screen par fauran badlein, phir backend ko bhejein.
      setAppointments((previous) =>
        previous.map((item) =>
          item.id === id ? { ...item, status, cancelReason: cancelReason ?? item.cancelReason } : item,
        ),
      );

      api.patch(`/appointments/${id}/status`, { status, cancelReason }).catch((err: Error) => {
        showToast("error", err.message);
        loadAppointments();
      });
    },
    [loadAppointments, showToast],
  );

  // ---------- Queue (backend) ----------

  const loadQueue = useCallback(() => {
    api
      .get<ApiQueueEntry[]>(`/queue?clinicId=${clinicId}`)
      .then((items) => setQueue(items.map(toQueueEntry)))
      .catch(() => showToast("error", "Queue load nahi hui. Server chal raha hai?"));
  }, [clinicId, showToast]);

  useEffect(() => {
    loadQueue();
  }, [loadQueue]);

  const addToQueue = useCallback(
    (patientId: string, doctorId: string, service: string, options?: QueueOptions) => {
      api
        .post("/queue", {
          patient: patientId,
          doctor: doctorId,
          clinicId,
          service,
          appointment: options?.appointmentId,
          isWalkIn: options?.isWalkIn ?? false,
        })
        .then(() => {
          showToast("success", "Queue mein add ho gaya.");
          loadQueue();
        })
        .catch((err: Error) => showToast("error", err.message));
    },
    [clinicId, loadQueue, showToast],
  );

    const updateQueueStatus = useCallback(
    (id: string, status: QueueStatus) => {
      const entry = queue.find((e) => e.id === id);

      setQueue((previous) => previous.map((e) => (e.id === id ? { ...e, status } : e)));
      api.patch(`/queue/${id}/status`, { status }).catch((err: Error) => {
        showToast("error", err.message);
        loadQueue();
      });

      // Queue entry Complete ho to linked appointment bhi Completed ho jaye.
      if (status === "Completed" && entry?.appointmentId) {
        updateAppointmentStatus(entry.appointmentId, "Completed");
      }
    },
    [queue, loadQueue, showToast, updateAppointmentStatus],
  );

  // ---------- Notifications & settings ----------

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((previous) => previous.map((item) => ({ ...item, read: true })));
  }, []);

  const updateSettings = useCallback((next: AppSettings) => setSettings(next), []);

  const unreadCount = useMemo(() => notifications.filter((item) => !item.read).length, [notifications]);

  const value = useMemo<AppContextValue>(
    () => ({
      accounts: demoAccounts,
      currentAccount,
      role: currentAccount.role,
      switchAccount,
      clinicId,
      setClinicId,
      appointments,
      bookAppointment,
      updateAppointmentStatus,
      queue,
      addToQueue,
      updateQueueStatus,
      notifications,
      unreadCount,
      markAllNotificationsRead,
      settings,
      updateSettings,
      toasts,
      showToast,
      dismissToast,
    }),
    [
      currentAccount,
      switchAccount,
      clinicId,
      setClinicId,
      appointments,
      bookAppointment,
      updateAppointmentStatus,
      queue,
      addToQueue,
      updateQueueStatus,
      notifications,
      unreadCount,
      markAllNotificationsRead,
      settings,
      updateSettings,
      toasts,
      showToast,
      dismissToast,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}