const express = require("express")

const db = require("../config/db")
const asyncHandler = require("../utils/asyncHandler")
const { requireFields } = require("../utils/validation")
const { protect, authorize } = require("../middleware/authMiddleware")

const router = express.Router()

router.get("/", protect, asyncHandler(async (req, res) => {
  const [rows] = await db.execute("SELECT id, name, unit, description FROM medications ORDER BY name ASC")
  res.json(rows)
}))

router.post("/", protect, authorize("admin", "doctor"), asyncHandler(async (req, res) => {
  const { name, unit = null, description = null } = req.body
  requireFields(req.body, ["name"])
  const [result] = await db.execute(
    "INSERT INTO medications (name, unit, description) VALUES (?, ?, ?)",
    [name, unit, description]
  )
  res.status(201).json({ message: "Medication created successfully", medicationId: result.insertId })
}))

module.exports = router
