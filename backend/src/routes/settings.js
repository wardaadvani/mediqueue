import { Router } from "express";
import Setting from "../models/Setting.js";

const router = Router();

// GET /api/settings
router.get("/", async (req, res, next) => {
  try {
    const settings = await Setting.findOne({ key: "main" });
    res.json(settings ?? {});
  } catch (err) {
    next(err);
  }
});

// PUT /api/settings
router.put("/", async (req, res, next) => {
  try {
    const updated = await Setting.findOneAndUpdate(
      { key: "main" },
      { ...req.body, key: "main" },
      { new: true, upsert: true }
    );
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

export default router;