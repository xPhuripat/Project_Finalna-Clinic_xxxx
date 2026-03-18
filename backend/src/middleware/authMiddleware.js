const jwt = require("jsonwebtoken")

const { AppError } = require("../utils/appError")

function protect(req, res, next) {
  const authHeader = req.headers.authorization || ""
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null

  if (!token) {
    return next(new AppError("Authentication token is required", 401))
  }

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET || "clinic_secret_key")
    next()
  } catch (error) {
    next(new AppError("Invalid or expired token", 401))
  }
}

function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(new AppError("You do not have permission to access this resource", 403))
    }
    next()
  }
}

module.exports = { protect, authorize }
