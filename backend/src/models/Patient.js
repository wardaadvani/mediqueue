import mongoose from "mongoose";

const patientSchema = new mongoose.Schema(
  {
    demoId: { type: String, index: true },
    name: { type: String, required: true, trim: true },
    age: Number,
    gender: { type: String, enum: ["Male", "Female", "Other"] },
    phone: String,
    email: String,
    city: String,
    insuranceProvider: { type: String, default: "None" },
    status: { type: String, enum: ["Active", "Inactive"], default: "Active" },
    totalVisits: { type: Number, default: 0 },
    lastVisit: Date,
  },
  { timestamps: true }
);

export default mongoose.model("Patient", patientSchema);