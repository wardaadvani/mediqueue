import mongoose from "mongoose";

const roomSchema = new mongoose.Schema(
  {
    clinicId: { type: String, required: true, index: true },
    name: { type: String, required: true },
    type: { type: String, enum: ["Consultation", "Procedure", "Waiting Area", "Lab"], required: true },
    floor: { type: Number, default: 1 },
    capacity: { type: Number, default: 1 },
    status: { type: String, enum: ["Available", "Occupied", "Maintenance"], default: "Available" },
    assignedDoctor: { type: mongoose.Schema.Types.ObjectId, ref: "Doctor" },
  },
  { timestamps: true }
);

export default mongoose.model("Room", roomSchema);