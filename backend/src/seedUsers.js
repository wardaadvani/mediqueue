import "dotenv/config";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { connectDB } from "./config/db.js";
import User from "./models/User.js";
import Doctor from "./models/Doctor.js";
import Patient from "./models/Patient.js";

await connectDB();
await User.deleteMany({});

const passwordHash = await bcrypt.hash("demo123", 10);
const doctor = await Doctor.findOne({ demoId: "doc-1" });
const patient = await Patient.findOne({ demoId: "pat-1" });

await User.insertMany([
  { name: "Admin User", email: "admin@mediqueue.demo", passwordHash, role: "admin" },
  { name: "Reception Desk", email: "reception@mediqueue.demo", passwordHash, role: "receptionist" },
  { name: "Dr. Zain Abbas", email: "zain.abbas@mediqueue.demo", passwordHash, role: "doctor", doctor: doctor?._id },
  { name: "Ali Raza", email: "ali.raza@example.demo", passwordHash, role: "patient", patient: patient?._id },
]);

console.log("Users seed complete. Password: demo123");
await mongoose.disconnect();
process.exit(0);