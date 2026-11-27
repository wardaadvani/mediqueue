import { Router } from "express";
import mongoose from "mongoose";
import QueueEntry from "../models/QueueEntry.js";
import Doctor from "../models/Doctor.js";
import Patient from "../models/Patient.js";
import Appointment from "../models/Appointment.js";
import Invoice from "../models/Invoice.js";

const router = Router();

async function resolveId(Model, value) {
  if (mongoose.isValidObjectId(value)) return value;
  const doc = await Model.findOne({ demoId: value });
  return doc?._id;
}

// Complete hone par patient ka invoice khud ban jata hai (doctor ki fee ke saath).
async function createInvoiceForVisit(entry) {
  if (entry.appointment) {
    const exists = await Invoice.findOne({ appointment: entry.appointment });
    if (exists) return;
  }

  const doctor = await Doctor.findById(entry.doctor);
  const fee = doctor?.consultationFee ?? 0;
  const today = new Date().toISOString().slice(0, 10);

  await Invoice.create({
    patient: entry.patient,
    appointment: entry.appointment,
    clinicId: entry.clinicId,
    date: today,
    items: [{ description: entry.service || "Consultation", amount: fee }],
    amount: fee,
    status: "Pending",
    paymentMethod: "Cash",
  });
}

// GET /api/queue?clinicId=clinic-main
router.get("/", async (req, res, next) => {
  try {
    const filter = req.query.clinicId ? { clinicId: req.query.clinicId } : {};
    const items = await QueueEntry.find(filter)
      .populate("patient", "name")
      .populate("doctor", "name")
      .sort({ checkedInAt: 1 });
    res.json(items);
  } catch (err) {
    next(err);
  }
});

// POST /api/queue
router.post("/", async (req, res, next) => {
  try {
    const patientId = await resolveId(Patient, req.body.patient);
    const doctorId = await resolveId(Doctor, req.body.doctor);
    if (!patientId || !doctorId) {
      return res.status(400).json({ message: "Patient ya doctor nahi mila." });
    }

    const last = await QueueEntry.findOne({ clinicId: req.body.clinicId }).sort({ createdAt: -1 });
    const lastNumber = last ? parseInt(last.token.replace("Q-", ""), 10) : 109;

    const entry = await QueueEntry.create({
      ...req.body,
      patient: patientId,
      doctor: doctorId,
      token: `Q-${lastNumber + 1}`,
    });
    res.status(201).json(entry);
  } catch (err) {
    next(err);
  }
});

// PATCH /api/queue/:id/status
router.patch("/:id/status", async (req, res, next) => {
  try {
    const entry = await QueueEntry.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true }
    );
    if (!entry) return res.status(404).json({ message: "Queue entry not found" });

    if (req.body.status === "Completed") {
      if (entry.appointment) {
        await Appointment.updateOne({ _id: entry.appointment }, { status: "Completed" });
      }
      await createInvoiceForVisit(entry);
    }

    res.json(entry);
  } catch (err) {
    next(err);
  }
});

export default router;