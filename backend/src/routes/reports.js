import { Router } from "express";
import Appointment from "../models/Appointment.js";
import Patient from "../models/Patient.js";
import Invoice from "../models/Invoice.js";
import QueueEntry from "../models/QueueEntry.js";

const router = Router();

// GET /api/reports/summary?clinicId=clinic-main
router.get("/summary", async (req, res, next) => {
  try {
    const clinicId = req.query.clinicId || "clinic-main";
    const today = new Date().toISOString().slice(0, 10);

    const [totalPatients, appointments, todayAppts, completedToday, paidInvoices, statusCounts, departments, dayCounts] =
      await Promise.all([
        Patient.countDocuments(),
        Appointment.countDocuments({ clinicId }),
        Appointment.countDocuments({ clinicId, date: today }),
        Appointment.countDocuments({ clinicId, date: today, status: "Completed" }),
        Invoice.aggregate([
          { $match: { clinicId, status: "Paid" } },
          { $group: { _id: { $substr: ["$date", 0, 10] }, revenue: { $sum: "$amount" } } },
          { $sort: { _id: 1 } },
        ]),
        Appointment.aggregate([
          { $match: { clinicId } },
          { $group: { _id: "$status", value: { $sum: 1 } } },
        ]),
        Appointment.aggregate([
          { $match: { clinicId } },
          {
            $lookup: { from: "doctors", localField: "doctor", foreignField: "_id", as: "doc" },
          },
          { $unwind: "$doc" },
          {
            $group: {
              _id: "$doc.specialty",
              appointments: { $sum: 1 },
              completed: { $sum: { $cond: [{ $eq: ["$status", "Completed"] }, 1, 0] } },
              cancelled: {
                $sum: { $cond: [{ $in: ["$status", ["Cancelled", "No Show"]] }, 1, 0] },
              },
            },
          },
          { $sort: { appointments: -1 } },
        ]),
        Appointment.aggregate([
          { $match: { clinicId } },
          { $group: { _id: "$date", value: { $sum: 1 } } },
          { $sort: { _id: 1 } },
        ]),
      ]);

    res.json({
      totalPatients,
      appointments,
      todayAppointments: todayAppts,
      completedToday,
      revenueTrend: paidInvoices.map((d) => ({ label: d._id.slice(5), revenue: d.revenue })),
      statusSlices: statusCounts.map((s) => ({ name: s._id, value: s.value })),
      departmentStats: departments.map((d) => ({
        department: d._id,
        appointments: d.appointments,
        completed: d.completed,
        cancelled: d.cancelled,
      })),
      dayCounts: dayCounts.map((d) => ({ label: d._id.slice(5), value: d.value })),
    });
  } catch (err) {
    next(err);
  }
});

export default router;