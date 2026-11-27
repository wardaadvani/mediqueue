import { Router } from "express";
import mongoose from "mongoose";
import Appointment from "../models/Appointment.js";
import Doctor from "../models/Doctor.js";
import Patient from "../models/Patient.js";

const router = Router();

// Frontend demo IDs ("doc-1", "pat-1") ko MongoDB _id mein badalta hai.
async function resolveId(Model, value) {
  if (mongoose.isValidObjectId(value)) return value;
  const doc = await Model.findOne({ demoId: value });
  return doc?._id;
}

// GET /api/appointments?clinicId=clinic-main&date=2026-11-19
router.get("/", async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.clinicId) filter.clinicId = req.query.clinicId;
    if (req.query.date) filter.date = req.query.date;

    const items = await Appointment.find(filter)
      .populate("patient", "name")
      .populate("doctor", "name specialty")
      .sort({ date: 1, time: 1 });

    res.json(items);
  } catch (err) {
    next(err);
  }
});

// POST /api/appointments
router.post("/", async (req, res, next) => {
  try {
    const patientId = await resolveId(Patient, req.body.patient);
    const doctorId = await resolveId(Doctor, req.body.doctor);

    if (!patientId || !doctorId) {
      return res.status(400).json({ message: "Patient ya doctor nahi mila." });
    }

    const appointment = await Appointment.create({
      ...req.body,
      patient: patientId,
      doctor: doctorId,
    });
    res.status(201).json(appointment);
  } catch (err) {
    next(err);
  }
});

// PATCH /api/appointments/:id/status
router.patch("/:id/status", async (req, res, next) => {
  try {
    const updated = await Appointment.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status, cancelReason: req.body.cancelReason },
      { new: true }
    );
    if (!updated) return res.status(404).json({ message: "Appointment not found" });
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

export default router;