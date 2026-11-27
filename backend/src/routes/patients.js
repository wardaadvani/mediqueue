import { Router } from "express";
import Patient from "../models/Patient.js";

const router = Router();

// GET /api/patients?search=ali
router.get("/", async (req, res, next) => {
  try {
    const { search } = req.query;
    const filter = search ? { name: { $regex: search, $options: "i" } } : {};
    res.json(await Patient.find(filter).sort({ name: 1 }));
  } catch (err) {
    next(err);
  }
});

// POST /api/patients
router.post("/", async (req, res, next) => {
  try {
    const patient = await Patient.create(req.body);
    res.status(201).json(patient);
  } catch (err) {
    next(err);
  }
});

export default router;