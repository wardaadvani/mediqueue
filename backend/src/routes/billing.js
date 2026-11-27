import { Router } from "express";
import mongoose from "mongoose";
import Invoice from "../models/Invoice.js";
import Claim from "../models/Claim.js";
import Patient from "../models/Patient.js";

const router = Router();

async function resolvePatient(value) {
  if (mongoose.isValidObjectId(value)) return value;
  const doc = await Patient.findOne({ demoId: value });
  return doc?._id;
}

// GET /api/billing/invoices?clinicId=clinic-main
router.get("/invoices", async (req, res, next) => {
  try {
    const filter = req.query.clinicId ? { clinicId: req.query.clinicId } : {};
    const items = await Invoice.find(filter).populate("patient", "name").sort({ date: -1 });
    res.json(items);
  } catch (err) {
    next(err);
  }
});

// POST /api/billing/invoices
router.post("/invoices", async (req, res, next) => {
  try {
    const patientId = await resolvePatient(req.body.patient);
    if (!patientId) return res.status(400).json({ message: "Patient nahi mila." });

    const invoice = await Invoice.create({ ...req.body, patient: patientId });
    res.status(201).json(invoice);
  } catch (err) {
    next(err);
  }
});

// PATCH /api/billing/invoices/:id/status
router.patch("/invoices/:id/status", async (req, res, next) => {
  try {
    const updated = await Invoice.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true }
    );
    if (!updated) return res.status(404).json({ message: "Invoice not found" });
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

// GET /api/billing/claims
router.get("/claims", async (req, res, next) => {
  try {
    const items = await Claim.find().populate("patient", "name").populate("invoice", "amount").sort({ createdAt: -1 });
    res.json(items);
  } catch (err) {
    next(err);
  }
});

// PATCH /api/billing/claims/:id/status
router.patch("/claims/:id/status", async (req, res, next) => {
  try {
    const updated = await Claim.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true }
    );
    if (!updated) return res.status(404).json({ message: "Claim not found" });
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

export default router;