import mongoose from "mongoose";

const doctorSchema = new mongoose.Schema(
  {
    demoId: { type: String, index: true },
    name: { type: String, required: true, trim: true },
    specialty: { type: String, required: true },
    clinicId: { type: String, required: true },
    roomId: String,
    experienceYears: { type: Number, default: 0 },
    rating: { type: Number, default: 0 },
    languages: [String],
    bio: String,
    consultationFee: { type: Number, default: 0 },
    availableDays: [String],
    status: {
      type: String,
      enum: ["Available", "In Consultation", "On Break", "On Leave"],
      default: "Available",
    },
    phone: String,
    email: String,
  },
  { timestamps: true }
);

export default mongoose.model("Doctor", doctorSchema);