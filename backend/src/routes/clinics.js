import { Router } from "express";
import Clinic from "../models/Clinic.js";
import Room from "../models/Room.js";

const router = Router();

// GET /api/clinics
router.get("/", async (req, res, next) => {
  try {
    res.json(await Clinic.find().sort({ clinicId: 1 }));
  } catch (err) {
    next(err);
  }
});

// GET /api/clinics/rooms?clinicId=clinic-main
router.get("/rooms", async (req, res, next) => {
  try {
    const filter = req.query.clinicId ? { clinicId: req.query.clinicId } : {};
    const rooms = await Room.find(filter).populate("assignedDoctor", "name").sort({ name: 1 });
    res.json(rooms);
  } catch (err) {
    next(err);
  }
});

// PATCH /api/clinics/rooms/:id/status
router.patch("/rooms/:id/status", async (req, res, next) => {
  try {
    const updated = await Room.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true });
    if (!updated) return res.status(404).json({ message: "Room not found" });
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

export default router;