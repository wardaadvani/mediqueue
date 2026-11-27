// =====================================================================
// MediQueue — shared TypeScript types
// All data in this app is fictional demo data (no real patients).
// =====================================================================

// ---------- Roles & navigation ----------

export type Role = "patient" | "doctor" | "receptionist" | "admin";

export type NavKey =
  | "dashboard"
  | "appointments"
  | "queue"
  | "doctors"
  | "patients"
  | "schedules"
  | "clinics"
  | "billing"
  | "reports"
  | "assistant"
  | "settings";

export interface NavItem {
  key: NavKey;
  label: string;
  path: string;
}

export interface DemoAccount {
  id: string;
  name: string;
  email: string;
  role: Role;
  initials: string;
  /** Links a patient demo account to a patient record */
  patientId?: string;
  /** Links a doctor demo account to a doctor record */
  doctorId?: string;
}

// ---------- Shared helpers ----------

export type Weekday =
  | "Monday"
  | "Tuesday"
  | "Wednesday"
  | "Thursday"
  | "Friday"
  | "Saturday"
  | "Sunday";

export type ValidationErrors<T> = Partial<Record<keyof T, string>>;

export interface SelectOption {
  value: string;
  label: string;
}

export type ToastType = "success" | "error" | "info" | "warning";

export interface ToastMessage {
  id: string;
  type: ToastType;
  message: string;
}

// ---------- Doctors ----------

export type DoctorStatus = "Available" | "In Consultation" | "On Break" | "On Leave";

export interface Doctor {
  id: string;
  name: string;
  specialty: string;
  clinicId: string;
  roomId: string;
  experienceYears: number;
  rating: number;
  languages: string[];
  bio: string;
  consultationFee: number;
  availableDays: Weekday[];
  status: DoctorStatus;
  phone: string;
  email: string;
}

// ---------- Patients ----------

export type PatientStatus = "Active" | "Inactive";
export type Gender = "Male" | "Female" | "Other";

export interface Patient {
  id: string;
  name: string;
  age: number;
  gender: Gender;
  phone: string;
  email: string;
  city: string;
  registeredOn: string; // YYYY-MM-DD
  lastVisit: string; // YYYY-MM-DD or empty string
  totalVisits: number;
  insuranceProvider: string; // "None" when uninsured
  status: PatientStatus;
}

export interface PatientFormValues {
  name: string;
  age: string;
  gender: Gender;
  phone: string;
  email: string;
  city: string;
  insuranceProvider: string;
}

// ---------- Appointments ----------

export type AppointmentStatus =
  | "Pending"
  | "Confirmed"
  | "Checked In"
  | "In Consultation"
  | "Completed"
  | "Cancelled"
  | "No Show";

export interface Appointment {
  id: string;
  patientId: string;
  patientName: string;
  doctorId: string;
  doctorName: string;
  specialty: string;
  clinicId: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm (24-hour)
  service: string;
  status: AppointmentStatus;
  cancelReason?: string;
  createdAt: string; // ISO date-time
}

export interface BookingFormValues {
  patientId: string;
  doctorId: string;
  date: string;
  time: string;
  service: string;
}

export interface RescheduleFormValues {
  date: string;
  time: string;
}

export interface TimeSlot {
  time: string; // HH:mm
  available: boolean;
}

/** Basic NON-clinical visit note (no diagnosis or treatment data). */
export interface VisitNote {
  id: string;
  appointmentId: string;
  authorName: string;
  authorRole: Role;
  text: string;
  createdAt: string; // ISO date-time
}

// ---------- Queue & check-in ----------

export type QueueStatus =
  | "In Queue"
  | "Next"
  | "In Consultation"
  | "Completed"
  | "Cancelled";

export interface QueueEntry {
  id: string;
  token: string; // e.g. "Q-104"
  patientId: string;
  patientName: string;
  doctorId: string;
  appointmentId?: string;
  service: string;
  status: QueueStatus;
  waitMinutes: number;
  checkedInAt: string; // ISO date-time
  isWalkIn: boolean;
}

// ---------- Schedules ----------

export interface DoctorSchedule {
  id: string;
  doctorId: string;
  day: Weekday;
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  slotMinutes: number;
  maxPatients: number;
  isActive: boolean;
}

export interface ScheduleFormValues {
  doctorId: string;
  day: Weekday;
  startTime: string;
  endTime: string;
  slotMinutes: string;
  maxPatients: string;
}

// ---------- Clinics & rooms ----------

export type ClinicStatus = "Open" | "Closed";
export type RoomStatus = "Available" | "Occupied" | "Maintenance";
export type RoomType = "Consultation" | "Procedure" | "Waiting Area" | "Lab";

export interface Clinic {
  id: string;
  name: string;
  address: string;
  city: string;
  phone: string;
  openingHours: string;
  status: ClinicStatus;
  totalSlots: number;
}

export interface Room {
  id: string;
  clinicId: string;
  name: string;
  type: RoomType;
  floor: number;
  capacity: number;
  status: RoomStatus;
  assignedDoctorId?: string;
}

// ---------- Billing & insurance ----------

export type InvoiceStatus = "Paid" | "Pending" | "Overdue" | "Refunded";
export type PaymentMethod = "Cash" | "Card" | "Insurance" | "Online";

export interface InvoiceItem {
  description: string;
  amount: number;
}

export interface Invoice {
  id: string;
  patientId: string;
  patientName: string;
  appointmentId?: string;
  date: string; // YYYY-MM-DD
  items: InvoiceItem[];
  amount: number;
  status: InvoiceStatus;
  paymentMethod: PaymentMethod;
}

export type ClaimStatus = "Submitted" | "In Review" | "Approved" | "Rejected";

export interface InsuranceClaim {
  id: string;
  patientId: string;
  patientName: string;
  provider: string;
  policyNumber: string; // fictional demo value
  invoiceId: string;
  amount: number;
  status: ClaimStatus;
  submittedOn: string; // YYYY-MM-DD
}

// ---------- Notifications ----------

export type NotificationType =
  | "appointment"
  | "reminder"
  | "queue"
  | "billing"
  | "system";

export interface AppNotification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  createdAt: string; // ISO date-time
  read: boolean;
}

// ---------- Reports & analytics ----------

export interface TrendPoint {
  label: string;
  value: number;
}

export interface DepartmentStat {
  department: string;
  appointments: number;
  completed: number;
  cancelled: number;
}

export interface RevenuePoint {
  label: string;
  revenue: number;
  claims: number;
}

export interface StatusSlice {
  name: string;
  value: number;
}

export interface DashboardStats {
  todaysAppointments: number;
  inQueue: number;
  completed: number;
  capacityPercent: number;
  totalSlots: number;
  booked: number;
  inProgress: number;
  appointmentsGrowth: number; // percent vs last week
  completedGrowth: number; // percent vs last week
}

// ---------- AI assistant (information & appointment help only) ----------

export type ChatSender = "user" | "assistant";

export interface ChatMessage {
  id: string;
  sender: ChatSender;
  text: string;
  createdAt: string; // ISO date-time
  isError?: boolean;
}

export interface ChatConversation {
  id: string;
  title: string;
  messages: ChatMessage[];
  updatedAt: string; // ISO date-time
}

export interface AssistantRequest {
  message: string;
  conversationId: string;
}

export interface AssistantResponse {
  reply: string;
  /** "demo" = local rule-based replies; "api" = future real AI service */
  source: "demo" | "api";
}

// ---------- Settings ----------

export interface ClinicSettings {
  clinicName: string;
  contactEmail: string;
  contactPhone: string;
  defaultSlotMinutes: number;
  timezone: string;
  language: string;
}

export interface NotificationSettings {
  emailAlerts: boolean;
  smsReminders: boolean;
  queueAlerts: boolean;
  billingAlerts: boolean;
  reminderHoursBefore: number;
}

export interface AppSettings {
  clinic: ClinicSettings;
  notifications: NotificationSettings;
}