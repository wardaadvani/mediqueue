import type { TimeSlot } from "../types";

// Date and time helpers. All times are 24-hour "HH:mm" strings.

/** Converts "HH:mm" into minutes since midnight. */
export function timeToMinutes(time: string): number {
  const [hours = 0, minutes = 0] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

/** Converts minutes since midnight into "HH:mm". */
export function minutesToTime(totalMinutes: number): string {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

/** Converts "HH:mm" (24-hour) into "hh:mm AM/PM" for display. */
export function formatTime12(time: string): string {
  const [hour = 0, minute = 0] = time.split(":").map(Number);
  const period = hour >= 12 ? "PM" : "AM";
  const hour12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${String(hour12).padStart(2, "0")}:${String(minute).padStart(2, "0")} ${period}`;
}

/** Converts "YYYY-MM-DD" into "17 Nov 2026" for display. */
export function formatDate(isoDate: string): string {
  const [year = 1970, month = 1, day = 1] = isoDate.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

/** Builds time slots between a start and end time, used by the booking page. */
export function buildTimeSlots(startTime: string, endTime: string, slotMinutes: number): TimeSlot[] {
  const slots: TimeSlot[] = [];
  const endMinutes = timeToMinutes(endTime);

  for (
    let current = timeToMinutes(startTime);
    current + slotMinutes <= endMinutes;
    current += slotMinutes
  ) {
    slots.push({ time: minutesToTime(current), available: true });
  }

  return slots;
}