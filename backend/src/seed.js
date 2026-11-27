import "dotenv/config";
import mongoose from "mongoose";
import { connectDB } from "./config/db.js";
import Doctor from "./models/Doctor.js";
import Patient from "./models/Patient.js";
import Appointment from "./models/Appointment.js";
import Invoice from "./models/Invoice.js";

await connectDB();
await Promise.all([
  Doctor.deleteMany(),
  Patient.deleteMany(),
  Appointment.deleteMany(),
  Invoice.deleteMany(),
]);

const weekdays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

const doctors = await Doctor.insertMany([
  { demoId: "doc-1", name: "Dr. Zain Abbas", specialty: "Cardiology", clinicId: "clinic-main", roomId: "room-101", experienceYears: 14, rating: 4.9, consultationFee: 4000, availableDays: weekdays, status: "In Consultation" },
  { demoId: "doc-2", name: "Dr. Madiha Shah", specialty: "Internal Medicine", clinicId: "clinic-main", roomId: "room-102", experienceYears: 11, rating: 4.8, consultationFee: 3000, availableDays: [...weekdays, "Saturday"], status: "Available" },
  { demoId: "doc-3", name: "Dr. Usman Qureshi", specialty: "Orthopedics", clinicId: "clinic-main", roomId: "room-103", experienceYears: 16, rating: 4.7, consultationFee: 3500, availableDays: weekdays, status: "Available" },
  { demoId: "doc-4", name: "Dr. Hina Farooq", specialty: "Pediatrics", clinicId: "clinic-main", roomId: "room-104", experienceYears: 9, rating: 4.9, consultationFee: 2500, availableDays: weekdays, status: "On Break" },
  { demoId: "doc-5", name: "Dr. Kamran Yousuf", specialty: "General Medicine", clinicId: "clinic-main", roomId: "room-105", experienceYears: 8, rating: 4.6, consultationFee: 2000, availableDays: [...weekdays, "Saturday"], status: "Available" },
  { demoId: "doc-6", name: "Dr. Sana Mirza", specialty: "Dermatology", clinicId: "clinic-north", roomId: "room-201", experienceYears: 7, rating: 4.7, consultationFee: 3000, availableDays: ["Tuesday", "Wednesday", "Thursday", "Saturday"], status: "Available" },
  { demoId: "doc-7", name: "Dr. Bilal Hashmi", specialty: "ENT", clinicId: "clinic-city", roomId: "room-301", experienceYears: 12, rating: 4.5, consultationFee: 3000, availableDays: ["Monday", "Tuesday", "Thursday", "Friday"], status: "On Leave" },
  { demoId: "doc-8", name: "Dr. Farah Naseem", specialty: "Gynecology", clinicId: "clinic-west", roomId: "room-401", experienceYears: 13, rating: 4.8, consultationFee: 3500, availableDays: ["Monday", "Tuesday", "Wednesday", "Friday"], status: "Available" },
]);

const patients = await Patient.insertMany([
  { demoId: "pat-1", name: "Ali Raza", age: 34, gender: "Male", phone: "+92 300 1000001", city: "Lahore", insuranceProvider: "Shield Health" },
  { demoId: "pat-2", name: "Sara Khan", age: 28, gender: "Female", phone: "+92 300 1000002", city: "Lahore" },
  { demoId: "pat-3", name: "Ahmed Malik", age: 52, gender: "Male", phone: "+92 300 1000003", city: "Islamabad", insuranceProvider: "CarePlus Insurance" },
  { demoId: "pat-4", name: "Ayesha Noor", age: 7, gender: "Female", phone: "+92 300 1000004", city: "Lahore", insuranceProvider: "Shield Health" },
]);

const today = new Date().toISOString().slice(0, 10);

await Appointment.create({
  patient: patients[0]._id,
  doctor: doctors[0]._id,
  clinicId: "clinic-main",
  date: today,
  time: "11:00",
  service: "Cardiology Consultation",
  status: "Confirmed",
});

await Invoice.insertMany([
  { patient: patients[0]._id, clinicId: "clinic-main", date: today, items: [{ description: "General Consultation", amount: 2000 }], amount: 2000, status: "Paid", paymentMethod: "Insurance" },
  { patient: patients[2]._id, clinicId: "clinic-main", date: today, items: [{ description: "Cardiology Consultation", amount: 4000 }, { description: "ECG", amount: 1200 }], amount: 5200, status: "Pending", paymentMethod: "Insurance" },
  { patient: patients[1]._id, clinicId: "clinic-main", date: today, items: [{ description: "Routine Check-up", amount: 3000 }], amount: 3000, status: "Overdue", paymentMethod: "Cash" },
]);

console.log("Seed complete");
await mongoose.disconnect();
process.exit(0);