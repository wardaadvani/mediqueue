import mongoose from "mongoose";

const invoiceSchema = new mongoose.Schema(
  {
    patient: { type: mongoose.Schema.Types.ObjectId, ref: "Patient", required: true },
    appointment: { type: mongoose.Schema.Types.ObjectId, ref: "Appointment" },
    clinicId: { type: String, required: true },
    date: { type: String, required: true }, // YYYY-MM-DD
    items: [
      {
        description: { type: String, required: true },
        amount: { type: Number, required: true },
      },
    ],
    amount: { type: Number, required: true },
    status: {
      type: String,
      enum: ["Paid", "Pending", "Overdue", "Refunded"],
      default: "Pending",
    },
    paymentMethod: {
      type: String,
      enum: ["Cash", "Card", "Insurance", "Online"],
      default: "Cash",
    },
  },
  { timestamps: true }
);

export default mongoose.model("Invoice", invoiceSchema);