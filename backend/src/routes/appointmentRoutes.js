const express = require("express")

const db = require("../config/db")
const asyncHandler = require("../utils/asyncHandler")
const { requireFields } = require("../utils/validation")
const { protect } = require("../middleware/authMiddleware")

const router = express.Router()

router.get("/", protect, asyncHandler(async (req, res) => {
  const [rows] = await db.execute(`
    SELECT
      a.id,
      a.patient_id,
      a.doctor_id,
      a.appointment_date,
      a.status,
      a.note,
      CONCAT(p.first_name, ' ', p.last_name) AS patient_name,
      d.name AS doctor_name
    FROM appointments a
    JOIN patients p ON p.id = a.patient_id
    JOIN doctors d ON d.id = a.doctor_id
    ORDER BY a.appointment_date DESC
  `)
  res.json(rows)
}))

router.post("/", protect, asyncHandler(async (req, res) => {
  const { patient_id, doctor_id, appointment_date, status = "scheduled", note = null } = req.body
  requireFields(req.body, ["patient_id", "doctor_id", "appointment_date"])

  const [result] = await db.execute(
    `
    INSERT INTO appointments (patient_id, doctor_id, appointment_date, status, note)
    VALUES (?, ?, ?, ?, ?)
    `,
    [patient_id, doctor_id, appointment_date, status, note]
  )

  res.status(201).json({ message: "Appointment created successfully", appointmentId: result.insertId })
}))

module.exports = router
