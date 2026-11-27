import type { Clinic, Room } from "../types";

// Fictional demo clinics and rooms. Not real locations or real database data.

export const clinics: Clinic[] = [
  {
    id: "clinic-main",
    name: "Main Clinic",
    address: "12 Garden Avenue, Gulberg",
    city: "Lahore",
    phone: "+92 42 0000 1000",
    openingHours: "Mon–Sat, 09:00 – 17:00",
    status: "Open",
    totalSlots: 160,
  },
  {
    id: "clinic-north",
    name: "North Clinic",
    address: "45 Canal Road, Model Town",
    city: "Lahore",
    phone: "+92 42 0000 2000",
    openingHours: "Mon–Sat, 10:00 – 16:00",
    status: "Open",
    totalSlots: 80,
  },
  {
    id: "clinic-city",
    name: "City Clinic",
    address: "8 Mall Road, Saddar",
    city: "Rawalpindi",
    phone: "+92 51 0000 3000",
    openingHours: "Mon–Fri, 09:00 – 15:00",
    status: "Open",
    totalSlots: 64,
  },
  {
    id: "clinic-west",
    name: "West Clinic",
    address: "27 Jail Road, Faisal Town",
    city: "Lahore",
    phone: "+92 42 0000 4000",
    openingHours: "Mon–Fri, 10:00 – 15:00",
    status: "Closed",
    totalSlots: 48,
  },
];

export const rooms: Room[] = [
  // ---- Main Clinic ----
  { id: "room-101", clinicId: "clinic-main", name: "Consultation Room 101", type: "Consultation", floor: 1, capacity: 3, status: "Occupied", assignedDoctorId: "doc-1" },
  { id: "room-102", clinicId: "clinic-main", name: "Consultation Room 102", type: "Consultation", floor: 1, capacity: 3, status: "Available", assignedDoctorId: "doc-2" },
  { id: "room-103", clinicId: "clinic-main", name: "Consultation Room 103", type: "Consultation", floor: 1, capacity: 3, status: "Available", assignedDoctorId: "doc-3" },
  { id: "room-104", clinicId: "clinic-main", name: "Consultation Room 104", type: "Consultation", floor: 1, capacity: 4, status: "Available", assignedDoctorId: "doc-4" },
  { id: "room-105", clinicId: "clinic-main", name: "Consultation Room 105", type: "Consultation", floor: 1, capacity: 3, status: "Available", assignedDoctorId: "doc-5" },
  { id: "room-110", clinicId: "clinic-main", name: "Main Waiting Area", type: "Waiting Area", floor: 0, capacity: 40, status: "Available" },
  { id: "room-120", clinicId: "clinic-main", name: "Procedure Room A", type: "Procedure", floor: 2, capacity: 5, status: "Maintenance" },
  { id: "room-130", clinicId: "clinic-main", name: "Sample Collection Lab", type: "Lab", floor: 2, capacity: 6, status: "Available" },

  // ---- North Clinic ----
  { id: "room-201", clinicId: "clinic-north", name: "Consultation Room 201", type: "Consultation", floor: 1, capacity: 3, status: "Available", assignedDoctorId: "doc-6" },
  { id: "room-210", clinicId: "clinic-north", name: "North Waiting Area", type: "Waiting Area", floor: 0, capacity: 20, status: "Available" },

  // ---- City Clinic ----
  { id: "room-301", clinicId: "clinic-city", name: "Consultation Room 301", type: "Consultation", floor: 1, capacity: 3, status: "Available", assignedDoctorId: "doc-7" },
  { id: "room-310", clinicId: "clinic-city", name: "City Waiting Area", type: "Waiting Area", floor: 0, capacity: 16, status: "Available" },

  // ---- West Clinic ----
  { id: "room-401", clinicId: "clinic-west", name: "Consultation Room 401", type: "Consultation", floor: 1, capacity: 3, status: "Available", assignedDoctorId: "doc-8" },
  { id: "room-410", clinicId: "clinic-west", name: "West Waiting Area", type: "Waiting Area", floor: 0, capacity: 12, status: "Available" },
];

/** Default clinic shown in the header selector. */
export const DEFAULT_CLINIC_ID = "clinic-main";