const express = require("express")

const db = require("../config/db")
const asyncHandler = require("../utils/asyncHandler")
const { requireFields } = require("../utils/validation")
const { protect } = require("../middleware/authMiddleware")

const router = express.Router()

router.get("/", protect, asyncHandler(async (req, res) => {
  const [rows] = await db.execute(`
    SELECT
      dg.id,
      dg.appointment_id,
      dg.patient_id,
      dg.doctor_id,
      dg.chief_complaint,
      dg.diagnosis,
      dg.treatment,
      dg.created_at,
      CONCAT(p.first_name, ' ', p.last_name) AS patient_name,
      d.name AS doctor_name
    FROM diagnoses dg
    JOIN patients p ON p.id = dg.patient_id
    JOIN doctors d ON d.id = dg.doctor_id
    ORDER BY dg.id DESC
  `)
  res.json(rows)
}))

router.post("/", protect, asyncHandler(async (req, res) => {
  const { appointment_id = null, patient_id, doctor_id, chief_complaint, diagnosis, treatment } = req.body
  requireFields(req.body, ["patient_id", "doctor_id", "diagnosis", "treatment"])

  const [result] = await db.execute(
    `
    INSERT INTO diagnoses (appointment_id, patient_id, doctor_id, chief_complaint, diagnosis, treatment)
    VALUES (?, ?, ?, ?, ?, ?)
    `,
    [appointment_id || null, patient_id, doctor_id, chief_complaint || null, diagnosis, treatment]
  )

  res.status(201).json({ message: "Diagnosis created successfully", diagnosisId: result.insertId })
}))

module.exports = router
