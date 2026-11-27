import mongoose from "mongoose";

const queueSchema = new mongoose.Schema(
  {
    token: { type: String, required: true },
    patient: { type: mongoose.Schema.Types.ObjectId, ref: "Patient", required: true },
    doctor: { type: mongoose.Schema.Types.ObjectId, ref: "Doctor", required: true },
    appointment: { type: mongoose.Schema.Types.ObjectId, ref: "Appointment" },
    clinicId: { type: String, required: true },
    service: String,
    status: {
      type: String,
      enum: ["In Queue", "Next", "In Consultation", "Completed", "Cancelled"],
      default: "In Queue",
    },
    isWalkIn: { type: Boolean, default: false },
    checkedInAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export default mongoose.model("QueueEntry", queueSchema);