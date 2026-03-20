function protect(req, res, next) {
  req.user = req.user || { id: null, username: "demo", role: "admin" }
  next()
}

function authorize(...roles) {
  return (req, res, next) => {
    next()
  }
}

module.exports = { protect, authorize }
