import mongoose from "mongoose";

const settingSchema = new mongoose.Schema(
  {
    key: { type: String, default: "main", unique: true },
    clinic: {
      clinicName: String,
      contactEmail: String,
      contactPhone: String,
      defaultSlotMinutes: Number,
      timezone: String,
      language: String,
    },
    notifications: {
      emailAlerts: Boolean,
      smsReminders: Boolean,
      queueAlerts: Boolean,
      billingAlerts: Boolean,
      reminderHoursBefore: Number,
    },
  },
  { timestamps: true }
);

export default mongoose.model("Setting", settingSchema);