import { Router } from "express";
import mongoose from "mongoose";
import Schedule from "../models/Schedule.js";
import Doctor from "../models/Doctor.js";

const router = Router();

async function resolveDoctor(value) {
  if (mongoose.isValidObjectId(value)) return value;
  const doc = await Doctor.findOne({ demoId: value });
  return doc?._id;
}

// GET /api/schedules?doctorId=...   (doctorId optional, ya demo id "doc-1")
router.get("/", async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.doctorId) {
      const id = await resolveDoctor(req.query.doctorId);
      if (!id) return res.json([]);
      filter.doctor = id;
    }
    const items = await Schedule.find(filter)
      .populate("doctor", "name specialty")
      .sort({ day: 1, startTime: 1 });
    res.json(items);
  } catch (err) {
    next(err);
  }
});

// POST /api/schedules
router.post("/", async (req, res, next) => {
  try {
    const doctorId = await resolveDoctor(req.body.doctor);
    if (!doctorId) return res.status(400).json({ message: "Doctor nahi mila." });
    const item = await Schedule.create({ ...req.body, doctor: doctorId });
    res.status(201).json(item);
  } catch (err) {
    next(err);
  }
});

// PATCH /api/schedules/:id
router.patch("/:id", async (req, res, next) => {
  try {
    const updated = await Schedule.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updated) return res.status(404).json({ message: "Schedule not found" });
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/schedules/:id
router.delete("/:id", async (req, res, next) => {
  try {
    const deleted = await Schedule.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Schedule not found" });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

export default router;