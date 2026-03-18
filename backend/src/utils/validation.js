const { AppError } = require("./appError")

function requireFields(payload, fields) {
  const missing = fields.filter((field) => {
    const value = payload[field]
    return value === undefined || value === null || value === ""
  })

  if (missing.length > 0) {
    throw new AppError(`Missing required field(s): ${missing.join(", ")}`, 400)
  }
}

module.exports = { requireFields }
