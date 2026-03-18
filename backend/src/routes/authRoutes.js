const express = require("express")
const bcrypt = require("bcryptjs")
const jwt = require("jsonwebtoken")

const db = require("../config/db")
const asyncHandler = require("../utils/asyncHandler")
const { AppError } = require("../utils/appError")
const { requireFields } = require("../utils/validation")
const { protect } = require("../middleware/authMiddleware")

const router = express.Router()

router.post(
  "/login",
  asyncHandler(async (req, res) => {
    const { username, password } = req.body
    requireFields(req.body, ["username", "password"])

    const [rows] = await db.execute("SELECT * FROM users WHERE username = ?", [username])
    if (rows.length === 0) {
      throw new AppError("Invalid username or password", 401)
    }

    const user = rows[0]
    const ok = await bcrypt.compare(password, user.password)
    if (!ok) {
      throw new AppError("Invalid username or password", 401)
    }

    const token = jwt.sign(
      { id: user.id, username: user.username, role: user.role },
      process.env.JWT_SECRET || "clinic_secret_key",
      { expiresIn: "1d" }
    )

    res.json({
      message: "Login successful",
      token,
      user: {
        id: user.id,
        username: user.username,
        role: user.role,
        full_name: user.full_name
      }
    })
  })
)

router.get(
  "/me",
  protect,
  asyncHandler(async (req, res) => {
    const [rows] = await db.execute(
      "SELECT id, username, role, full_name, created_at FROM users WHERE id = ?",
      [req.user.id]
    )
    if (rows.length === 0) {
      throw new AppError("User not found", 404)
    }
    res.json(rows[0])
  })
)

module.exports = router
