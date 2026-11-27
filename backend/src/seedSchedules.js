import "dotenv/config";
import mongoose from "mongoose";
import { connectDB } from "./config/db.js";
import Doctor from "./models/Doctor.js";
import Schedule from "./models/Schedule.js";

await connectDB();
await Schedule.deleteMany({});

const doctors = await Doctor.find();
const docs = [];

for (const doc of doctors) {
  for (const day of doc.availableDays) {
    docs.push({
      doctor: doc._id,
      day,
      startTime: "09:00",
      endTime: "17:00",
      slotMinutes: 20,
      maxPatients: 20,
      isActive: true,
    });
  }
}

await Schedule.insertMany(docs);
console.log(`Schedules seed complete: ${docs.length} entries`);
await mongoose.disconnect();
process.exit(0);