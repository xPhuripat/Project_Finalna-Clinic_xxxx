const express = require("express")

const db = require("../config/db")
const asyncHandler = require("../utils/asyncHandler")
const { protect } = require("../middleware/authMiddleware")

const router = express.Router()

router.get(
  "/summary",
  protect,
  asyncHandler(async (req, res) => {
    const [[counts]] = await db.query(`
      SELECT
        (SELECT COUNT(*) FROM patients) AS totalPatients,
        (SELECT COUNT(*) FROM doctors) AS totalDoctors,
        (SELECT COUNT(*) FROM appointments) AS totalAppointments,
        (SELECT COUNT(*) FROM diagnoses) AS totalDiagnoses
    `)
    res.json(counts)
  })
)

module.exports = router
