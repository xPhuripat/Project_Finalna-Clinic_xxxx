const path = require("path")
const express = require("express")
const cors = require("cors")

const authRoutes = require("./src/routes/authRoutes")
const dashboardRoutes = require("./src/routes/dashboardRoutes")
const doctorRoutes = require("./src/routes/doctorRoutes")
const patientRoutes = require("./src/routes/patientRoutes")
const appointmentRoutes = require("./src/routes/appointmentRoutes")
const diagnosisRoutes = require("./src/routes/diagnosisRoutes")
const medicationRoutes = require("./src/routes/medicationRoutes")
const prescriptionRoutes = require("./src/routes/prescriptionRoutes")
const { notFound, errorHandler } = require("./src/middleware/errorMiddleware")

const app = express()
const PORT = process.env.PORT || 5000
const frontendPath = path.join(__dirname, "..", "frontend")

app.use(
  cors({
    origin: process.env.CORS_ORIGIN || "*"
  })
)
app.use(express.json())
app.use(express.static(frontendPath, { index: false }))

app.get("/", (req, res) => {
  res.sendFile(path.join(frontendPath, "login.html"))
})
//localhost:5000/api/......
app.use("/api/auth", authRoutes)
app.use("/api/dashboard", dashboardRoutes)
app.use("/api/doctors", doctorRoutes)
app.use("/api/patients", patientRoutes)
app.use("/api/appointments", appointmentRoutes)
app.use("/api/diagnoses", diagnosisRoutes)
app.use("/api/medications", medicationRoutes)
app.use("/api/prescriptions", prescriptionRoutes)

app.use(notFound)
app.use(errorHandler)

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
  console.log(`Web: http://localhost:${PORT}`)
})
