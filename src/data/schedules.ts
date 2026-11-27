import type { Doctor, DoctorSchedule, Weekday } from "../types";
import { doctors } from "./doctors";

// Fictional demo schedules. Not real database data.
// Schedule days are generated from each doctor's availableDays in doctors.ts,
// so the two files always stay consistent.

export const weekdays: Weekday[] = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

interface ScheduleConfig {
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  slotMinutes: number;
  maxPatients: number;
}

// Working hours per doctor (first four match the dashboard design).
const scheduleConfigs: Record<string, ScheduleConfig> = {
  "doc-1": { startTime: "09:00", endTime: "16:00", slotMinutes: 20, maxPatients: 18 },
  "doc-2": { startTime: "09:00", endTime: "17:00", slotMinutes: 20, maxPatients: 20 },
  "doc-3": { startTime: "10:00", endTime: "16:00", slotMinutes: 20, maxPatients: 14 },
  "doc-4": { startTime: "09:00", endTime: "15:00", slotMinutes: 20, maxPatients: 16 },
  "doc-5": { startTime: "09:00", endTime: "17:00", slotMinutes: 30, maxPatients: 14 },
  "doc-6": { startTime: "10:00", endTime: "16:00", slotMinutes: 30, maxPatients: 10 },
  "doc-7": { startTime: "09:00", endTime: "15:00", slotMinutes: 30, maxPatients: 10 },
  "doc-8": { startTime: "10:00", endTime: "15:00", slotMinutes: 30, maxPatients: 8 },
};

const fallbackConfig: ScheduleConfig = {
  startTime: "09:00",
  endTime: "15:00",
  slotMinutes: 30,
  maxPatients: 10,
};

function buildDoctorSchedules(doctor: Doctor): DoctorSchedule[] {
  const config = scheduleConfigs[doctor.id] ?? fallbackConfig;
  return doctor.availableDays.map((day) => ({
    id: `sch-${doctor.id}-${day.toLowerCase()}`,
    doctorId: doctor.id,
    day,
    startTime: config.startTime,
    endTime: config.endTime,
    slotMinutes: config.slotMinutes,
    maxPatients: config.maxPatients,
    isActive: true,
  }));
}

export const schedules: DoctorSchedule[] = doctors.flatMap(buildDoctorSchedules);

/** Slot lengths (in minutes) offered in schedule forms. */
export const slotMinuteOptions: number[] = [15, 20, 30, 45, 60];