import "dotenv/config";
import express from "express";
import cors from "cors";
import { connectDB } from "./config/db.js";
import { requireAuth, requireRole } from "./middleware/auth.js";
import authRoutes from "./routes/auth.js";
import doctorRoutes from "./routes/doctors.js";
import patientRoutes from "./routes/patients.js";
import appointmentRoutes from "./routes/appointments.js";
import queueRoutes from "./routes/queue.js";
import billingRoutes from "./routes/billing.js";
import reportRoutes from "./routes/reports.js";
import clinicRoutes from "./routes/clinics.js";
import settingsRoutes from "./routes/settings.js";
import scheduleRoutes from "./routes/schedules.js";

const app = express();

app.use(cors({ origin: ["http://localhost:5173", "https://mediqueue-vwky.vercel.app"] }));
app.use(express.json());

app.get("/api/health", (req, res) => res.json({ status: "ok" }));

// Login aur /me bina token ke kaam karte hain.
app.use("/api/auth", authRoutes);

// Baaki sab routes ke liye login zaroori hai.
app.use("/api/doctors", requireAuth, doctorRoutes);
app.use("/api/patients", requireAuth, patientRoutes);
app.use("/api/appointments", requireAuth, appointmentRoutes);
app.use("/api/queue", requireAuth, queueRoutes);
app.use("/api/billing", requireAuth, requireRole("admin", "receptionist"), billingRoutes);
app.use("/api/reports", requireAuth, requireRole("admin", "receptionist"), reportRoutes);
app.use("/api/clinics", requireAuth, clinicRoutes);
app.use("/api/settings", requireAuth, requireRole("admin"), settingsRoutes);
app.use("/api/schedules", requireAuth, scheduleRoutes);

// Central error handler
app.use((err, req, res, next) => {
  if (err.code === 11000) {
    return res.status(409).json({ message: "That time slot is already booked for this doctor." });
  }
  if (err.name === "ValidationError" || err.name === "CastError") {
    return res.status(400).json({ message: err.message });
  }
  console.error(err);
  res.status(500).json({ message: "Something went wrong on the server." });
});

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  app.listen(PORT, '0.0.0.0', () => {
  console.log(`API running on port ${PORT}`);
});
});