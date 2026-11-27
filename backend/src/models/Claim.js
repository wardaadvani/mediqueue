import mongoose from "mongoose";

const claimSchema = new mongoose.Schema(
  {
    patient: { type: mongoose.Schema.Types.ObjectId, ref: "Patient", required: true },
    invoice: { type: mongoose.Schema.Types.ObjectId, ref: "Invoice", required: true },
    provider: { type: String, required: true },
    policyNumber: { type: String, required: true },
    amount: { type: Number, required: true },
    status: {
      type: String,
      enum: ["Submitted", "In Review", "Approved", "Rejected"],
      default: "Submitted",
    },
  },
  { timestamps: true }
);

export default mongoose.model("Claim", claimSchema);