const express = require("express")

const db = require("../config/db")
const asyncHandler = require("../utils/asyncHandler")
const { requireFields } = require("../utils/validation")
const { protect } = require("../middleware/authMiddleware")

const router = express.Router()

router.get("/", protect, asyncHandler(async (req, res) => {
  const [rows] = await db.execute(`
    SELECT
      pr.id,
      pr.diagnosis_id,
      pr.medication_id,
      pr.dosage,
      pr.duration_text,
      pr.instructions,
      m.name AS medication_name,
      CONCAT(p.first_name, ' ', p.last_name) AS patient_name
    FROM prescriptions pr
    JOIN medications m ON m.id = pr.medication_id
    JOIN diagnoses dg ON dg.id = pr.diagnosis_id
    JOIN patients p ON p.id = dg.patient_id
    ORDER BY pr.id DESC
  `)
  res.json(rows)
}))

router.post("/", protect, asyncHandler(async (req, res) => {
  const { diagnosis_id, medication_id, dosage, duration_text = null, instructions = null } = req.body
  requireFields(req.body, ["diagnosis_id", "medication_id", "dosage"])
  const [result] = await db.execute(
    `
    INSERT INTO prescriptions (diagnosis_id, medication_id, dosage, duration_text, instructions)
    VALUES (?, ?, ?, ?, ?)
    `,
    [diagnosis_id, medication_id, dosage, duration_text, instructions]
  )
  res.status(201).json({ message: "Prescription created successfully", prescriptionId: result.insertId })
}))

module.exports = router
