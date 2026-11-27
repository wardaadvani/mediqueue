import mongoose from "mongoose";

const clinicSchema = new mongoose.Schema(
  {
    clinicId: { type: String, required: true, unique: true }, // e.g. "clinic-main"
    name: { type: String, required: true },
    address: String,
    city: String,
    phone: String,
    openingHours: String,
    status: { type: String, enum: ["Open", "Closed"], default: "Open" },
    totalSlots: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.model("Clinic", clinicSchema);