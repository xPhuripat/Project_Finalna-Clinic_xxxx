const express = require("express")

const db = require("../config/db")
const asyncHandler = require("../utils/asyncHandler")
const { requireFields } = require("../utils/validation")
const { protect, authorize } = require("../middleware/authMiddleware")

const router = express.Router()

router.get(
  "/",
  protect,
  asyncHandler(async (req, res) => {
    const [rows] = await db.execute(
      "SELECT id, name, specialization, phone, created_at FROM doctors ORDER BY name ASC"
    )
    res.json(rows)
  })
)

router.post(
  "/",
  protect,
  authorize("admin"),
  asyncHandler(async (req, res) => {
    const { name, specialization, phone = null } = req.body
    requireFields(req.body, ["name", "specialization"])
    const [result] = await db.execute(
      "INSERT INTO doctors (name, specialization, phone) VALUES (?, ?, ?)",
      [name, specialization, phone]
    )
    res.status(201).json({ message: "Doctor created successfully", doctorId: result.insertId })
  })
)

module.exports = router
