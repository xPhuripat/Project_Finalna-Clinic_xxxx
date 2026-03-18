const express = require("express")

const db = require("../config/db")
const asyncHandler = require("../utils/asyncHandler")
const { requireFields } = require("../utils/validation")
const { protect } = require("../middleware/authMiddleware")

const router = express.Router()

router.get("/", protect, asyncHandler(async (req, res) => {
  const [rows] = await db.execute(`
    SELECT id, patient_code, first_name, last_name, gender, birth_date, phone, allergy_note, created_at
    FROM patients
    ORDER BY id DESC
  `)
  res.json(rows)
}))

router.get("/:id", protect, asyncHandler(async (req, res) => {
  const [rows] = await db.execute(
    `
    SELECT id, patient_code, first_name, last_name, gender, birth_date, phone, allergy_note, created_at
    FROM patients
    WHERE id = ?
    `,
    [req.params.id]
  )
  if (rows.length === 0) {
    return res.status(404).json({ message: "Patient not found" })
  }
  res.json(rows[0])
}))

router.post("/", protect, asyncHandler(async (req, res) => {
  const { first_name, last_name, gender, birth_date, phone = null, allergy_note = null } = req.body
  requireFields(req.body, ["first_name", "last_name", "gender", "birth_date"])

  const [result] = await db.execute(
    `
    INSERT INTO patients (patient_code, first_name, last_name, gender, birth_date, phone, allergy_note)
    VALUES (?, ?, ?, ?, ?, ?, ?)
    `,
    [`PT-${Date.now()}`, first_name, last_name, gender, birth_date, phone, allergy_note]
  )

  res.status(201).json({ message: "Patient created successfully", patientId: result.insertId })
}))

router.put("/:id", protect, asyncHandler(async (req, res) => {
  const { first_name, last_name, gender, birth_date, phone = null, allergy_note = null } = req.body
  requireFields(req.body, ["first_name", "last_name", "gender", "birth_date"])

  const [result] = await db.execute(
    `
    UPDATE patients
    SET first_name = ?, last_name = ?, gender = ?, birth_date = ?, phone = ?, allergy_note = ?
    WHERE id = ?
    `,
    [first_name, last_name, gender, birth_date, phone, allergy_note, req.params.id]
  )

  if (result.affectedRows === 0) {
    return res.status(404).json({ message: "Patient not found" })
  }

  res.json({ message: "Patient updated successfully" })
}))

router.delete("/:id", protect, asyncHandler(async (req, res) => {
  const connection = await db.getConnection()

  try {
    await connection.beginTransaction()
    const [patients] = await connection.execute("SELECT id FROM patients WHERE id = ?", [req.params.id])
    if (patients.length === 0) {
      await connection.rollback()
      return res.status(404).json({ message: "Patient not found" })
    }

    const [appointments] = await connection.execute("SELECT id FROM appointments WHERE patient_id = ?", [req.params.id])
    const appointmentIds = appointments.map((item) => item.id)
    const diagnosisConditions = ["patient_id = ?"]
    const diagnosisParams = [req.params.id]

    if (appointmentIds.length > 0) {
      diagnosisConditions.push(`appointment_id IN (${appointmentIds.map(() => "?").join(", ")})`)
      diagnosisParams.push(...appointmentIds)
    }

    const [diagnoses] = await connection.execute(
      `SELECT id FROM diagnoses WHERE ${diagnosisConditions.join(" OR ")}`,
      diagnosisParams
    )
    const diagnosisIds = [...new Set(diagnoses.map((item) => item.id))]

    if (diagnosisIds.length > 0) {
      const placeholders = diagnosisIds.map(() => "?").join(", ")
      await connection.execute(`DELETE FROM prescriptions WHERE diagnosis_id IN (${placeholders})`, diagnosisIds)
      await connection.execute(`DELETE FROM diagnoses WHERE id IN (${placeholders})`, diagnosisIds)
    }

    if (appointmentIds.length > 0) {
      const placeholders = appointmentIds.map(() => "?").join(", ")
      await connection.execute(`DELETE FROM appointments WHERE id IN (${placeholders})`, appointmentIds)
    }

    await connection.execute("DELETE FROM patients WHERE id = ?", [req.params.id])
    await connection.commit()
    res.json({ message: "Patient and related records deleted successfully" })
  } catch (error) {
    await connection.rollback()
    throw error
  } finally {
    connection.release()
  }
}))

module.exports = router
