import "dotenv/config";
import mongoose from "mongoose";
import { connectDB } from "./config/db.js";
import Clinic from "./models/Clinic.js";
import Room from "./models/Room.js";
import Doctor from "./models/Doctor.js";

await connectDB();
await Promise.all([Clinic.deleteMany({}), Room.deleteMany({})]);

await Clinic.insertMany([
  { clinicId: "clinic-main", name: "Main Clinic", address: "12 Garden Avenue, Gulberg", city: "Lahore", phone: "+92 42 0000 1000", openingHours: "Mon–Sat, 09:00 – 17:00", status: "Open", totalSlots: 160 },
  { clinicId: "clinic-north", name: "North Clinic", address: "45 Canal Road, Model Town", city: "Lahore", phone: "+92 42 0000 2000", openingHours: "Mon–Sat, 10:00 – 16:00", status: "Open", totalSlots: 80 },
  { clinicId: "clinic-city", name: "City Clinic", address: "8 Mall Road, Saddar", city: "Rawalpindi", phone: "+92 51 0000 3000", openingHours: "Mon–Fri, 09:00 – 15:00", status: "Open", totalSlots: 64 },
  { clinicId: "clinic-west", name: "West Clinic", address: "27 Jail Road, Faisal Town", city: "Lahore", phone: "+92 42 0000 4000", openingHours: "Mon–Fri, 10:00 – 15:00", status: "Closed", totalSlots: 48 },
]);

// Doctor ka _id demoId se nikal kar room se link karte hain.
async function doctorRef(demoId) {
  const doc = await Doctor.findOne({ demoId });
  return doc?._id;
}

await Room.insertMany([
  { clinicId: "clinic-main", name: "Consultation Room 101", type: "Consultation", floor: 1, capacity: 3, status: "Occupied", assignedDoctor: await doctorRef("doc-1") },
  { clinicId: "clinic-main", name: "Consultation Room 102", type: "Consultation", floor: 1, capacity: 3, status: "Available", assignedDoctor: await doctorRef("doc-2") },
  { clinicId: "clinic-main", name: "Consultation Room 103", type: "Consultation", floor: 1, capacity: 3, status: "Available", assignedDoctor: await doctorRef("doc-3") },
  { clinicId: "clinic-main", name: "Consultation Room 104", type: "Consultation", floor: 1, capacity: 4, status: "Available", assignedDoctor: await doctorRef("doc-4") },
  { clinicId: "clinic-main", name: "Consultation Room 105", type: "Consultation", floor: 1, capacity: 3, status: "Available", assignedDoctor: await doctorRef("doc-5") },
  { clinicId: "clinic-main", name: "Main Waiting Area", type: "Waiting Area", floor: 0, capacity: 40, status: "Available" },
  { clinicId: "clinic-main", name: "Procedure Room A", type: "Procedure", floor: 2, capacity: 5, status: "Maintenance" },
  { clinicId: "clinic-main", name: "Sample Collection Lab", type: "Lab", floor: 2, capacity: 6, status: "Available" },
  { clinicId: "clinic-north", name: "Consultation Room 201", type: "Consultation", floor: 1, capacity: 3, status: "Available", assignedDoctor: await doctorRef("doc-6") },
  { clinicId: "clinic-north", name: "North Waiting Area", type: "Waiting Area", floor: 0, capacity: 20, status: "Available" },
  { clinicId: "clinic-city", name: "Consultation Room 301", type: "Consultation", floor: 1, capacity: 3, status: "Available", assignedDoctor: await doctorRef("doc-7") },
  { clinicId: "clinic-city", name: "City Waiting Area", type: "Waiting Area", floor: 0, capacity: 16, status: "Available" },
  { clinicId: "clinic-west", name: "Consultation Room 401", type: "Consultation", floor: 1, capacity: 3, status: "Available", assignedDoctor: await doctorRef("doc-8") },
  { clinicId: "clinic-west", name: "West Waiting Area", type: "Waiting Area", floor: 0, capacity: 12, status: "Available" },
]);

console.log("Clinics seed complete");
await mongoose.disconnect();
process.exit(0);