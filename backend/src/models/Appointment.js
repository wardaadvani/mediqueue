import mongoose from "mongoose";

const appointmentSchema = new mongoose.Schema(
  {
    patient: { type: mongoose.Schema.Types.ObjectId, ref: "Patient", required: true },
    doctor: { type: mongoose.Schema.Types.ObjectId, ref: "Doctor", required: true },
    clinicId: { type: String, required: true },
    date: { type: String, required: true }, // YYYY-MM-DD
    time: { type: String, required: true }, // HH:mm
    service: { type: String, required: true },
    status: {
      type: String,
      enum: ["Pending", "Confirmed", "Checked In", "In Consultation", "Completed", "Cancelled", "No Show"],
      default: "Pending",
    },
    cancelReason: String,
  },
  { timestamps: true }
);

// Same doctor cannot have two active bookings at the same date and time.
appointmentSchema.index(
  { doctor: 1, date: 1, time: 1 },
  { unique: true, partialFilterExpression: { status: { $ne: "Cancelled" } } }
);

export default mongoose.model("Appointment", appointmentSchema);