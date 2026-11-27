import { Router } from "express";
import Doctor from "../models/Doctor.js";

const router = Router();

// GET /api/doctors?clinicId=clinic-main
router.get("/", async (req, res, next) => {
  try {
    const filter = req.query.clinicId ? { clinicId: req.query.clinicId } : {};
    res.json(await Doctor.find(filter).sort({ name: 1 }));
  } catch (err) {
    next(err);
  }
});

// POST /api/doctors
router.post("/", async (req, res, next) => {
  try {
    const doctor = await Doctor.create(req.body);
    res.status(201).json(doctor);
  } catch (err) {
    next(err);
  }
});

export default router;