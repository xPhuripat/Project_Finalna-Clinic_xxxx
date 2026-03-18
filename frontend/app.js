const API_BASE_URL = "http://localhost:5000/api"

const state = {
  token: localStorage.getItem("clinic_token") || "",
  user: JSON.parse(localStorage.getItem("clinic_user") || "null"),
  editingPatientId: null,
  patients: [],
  doctors: [],
  appointments: [],
  diagnoses: [],
  medications: [],
  prescriptions: []
}

const text = {
  labels: {
    select: "กรุณาเลือก",
    notLoggedIn: "ยังไม่ได้เข้าสู่ระบบ",
    currentUser: "ผู้ใช้ปัจจุบัน",
    patients: "ผู้ป่วย",
    doctors: "แพทย์",
    appointments: "การนัดหมาย",
    diagnoses: "การวินิจฉัย"
  },
  status: {
    scheduled: "นัดหมายแล้ว",
    completed: "เสร็จสิ้น",
    cancelled: "ยกเลิก"
  },
  gender: {
    male: "ชาย",
    female: "หญิง",
    other: "อื่น ๆ"
  }
}

const refs = {
  authInfo: document.querySelector("#auth-info"),
  messageBox: document.querySelector("#message-box"),
  stats: document.querySelector("#stats"),
  patientsTable: document.querySelector("#patients-table"),
  appointmentsTable: document.querySelector("#appointments-table"),
  diagnosesTable: document.querySelector("#diagnoses-table"),
  prescriptionsTable: document.querySelector("#prescriptions-table"),
  logoutButton: document.querySelector("#logout-button"),
  patientForm: document.querySelector("#patient-form"),
  patientFormTitle: document.querySelector("#patient-form-title"),
  patientSubmitButton: document.querySelector("#patient-submit-button"),
  patientCancelButton: document.querySelector("#patient-cancel-button")
}

const page = window.location.pathname.endsWith("/login.html") ? "login" : "dashboard"

bindEvents()
guardPage()

if (page === "dashboard") {
  renderAuthState()
  loadAllData()
}

function bindEvents() {
  const loginForm = document.querySelector("#login-form")
  if (loginForm) loginForm.addEventListener("submit", handleLogin)

  const patientForm = document.querySelector("#patient-form")
  if (patientForm) patientForm.addEventListener("submit", handlePatientSubmit)

  const appointmentForm = document.querySelector("#appointment-form")
  if (appointmentForm) appointmentForm.addEventListener("submit", (event) => submitForm(event, "/appointments"))

  const diagnosisForm = document.querySelector("#diagnosis-form")
  if (diagnosisForm) diagnosisForm.addEventListener("submit", (event) => submitForm(event, "/diagnoses"))

  const prescriptionForm = document.querySelector("#prescription-form")
  if (prescriptionForm) prescriptionForm.addEventListener("submit", (event) => submitForm(event, "/prescriptions"))

  if (refs.logoutButton) refs.logoutButton.addEventListener("click", logout)
  if (refs.patientCancelButton) refs.patientCancelButton.addEventListener("click", resetPatientForm)

  const refreshButton = document.querySelector("#refresh-button")
  if (refreshButton) refreshButton.addEventListener("click", loadAllData)
}

function guardPage() {
  if (page === "login" && state.token) {
    window.location.replace("/index.html")
    return
  }

  if (page === "dashboard" && !state.token) {
    window.location.replace("/login.html")
  }
}

async function handleLogin(event) {
  event.preventDefault()
  const body = Object.fromEntries(new FormData(event.target).entries())

  try {
    const response = await request("/auth/login", { method: "POST", body: JSON.stringify(body) }, false)
    state.token = response.token
    state.user = response.user
    localStorage.setItem("clinic_token", state.token)
    localStorage.setItem("clinic_user", JSON.stringify(state.user))
    showMessage(`เข้าสู่ระบบสำเร็จ: ${response.user.username}`)
    setTimeout(() => window.location.replace("/index.html"), 400)
  } catch (error) {
    showMessage(error.message, true)
  }
}

async function submitForm(event, endpoint) {
  event.preventDefault()
  if (!state.token) {
    showMessage("กรุณาเข้าสู่ระบบก่อน", true)
    return
  }

  const form = event.target
  const body = Object.fromEntries(new FormData(form).entries())

  try {
    await request(endpoint, { method: "POST", body: JSON.stringify(body) })
    form.reset()
    showMessage("บันทึกข้อมูลเรียบร้อย")
    loadAllData()
  } catch (error) {
    showMessage(error.message, true)
  }
}

async function handlePatientSubmit(event) {
  event.preventDefault()
  if (!state.token) {
    showMessage("กรุณาเข้าสู่ระบบก่อน", true)
    return
  }

  const body = Object.fromEntries(new FormData(event.target).entries())
  const isEditing = Boolean(state.editingPatientId)
  const endpoint = isEditing ? `/patients/${state.editingPatientId}` : "/patients"
  const method = isEditing ? "PUT" : "POST"

  try {
    await request(endpoint, { method, body: JSON.stringify(body) })
    showMessage(isEditing ? "แก้ไขข้อมูลผู้ป่วยเรียบร้อย" : "บันทึกข้อมูลผู้ป่วยเรียบร้อย")
    resetPatientForm()
    loadAllData()
  } catch (error) {
    showMessage(error.message, true)
  }
}

async function loadAllData() {
  if (!state.token) return

  try {
    const [summary, patients, doctors, appointments, diagnoses, medications, prescriptions] = await Promise.all([
      request("/dashboard/summary"),
      request("/patients"),
      request("/doctors"),
      request("/appointments"),
      request("/diagnoses"),
      request("/medications"),
      request("/prescriptions")
    ])

    state.patients = patients
    state.doctors = doctors
    state.appointments = appointments
    state.diagnoses = diagnoses
    state.medications = medications
    state.prescriptions = prescriptions

    renderStats(summary)
    renderSelectOptions()
    renderTables()
  } catch (error) {
    showMessage(error.message, true)
  }
}

async function request(endpoint, options = {}, needsAuth = true) {
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {})
  }
  if (needsAuth && state.token) headers.Authorization = `Bearer ${state.token}`

  const response = await fetch(`${API_BASE_URL}${endpoint}`, { ...options, headers })
  const data = await response.json()
  if (!response.ok) throw new Error(data.message || "Request failed")
  return data
}

function renderAuthState() {
  if (!refs.authInfo) return
  refs.authInfo.textContent = state.user
    ? `${text.labels.currentUser}: ${state.user.username} (${translateRole(state.user.role)})`
    : text.labels.notLoggedIn
}

function renderStats(summary) {
  if (!refs.stats) return
  refs.stats.innerHTML = [
    [`${text.labels.patients}`, summary.totalPatients],
    [`${text.labels.doctors}`, summary.totalDoctors],
    [`${text.labels.appointments}`, summary.totalAppointments],
    [`${text.labels.diagnoses}`, summary.totalDiagnoses]
  ]
    .map(([label, value]) => `<div class="stat"><div class="muted small">${label}</div><strong>${value}</strong></div>`)
    .join("")
}

function renderSelectOptions() {
  fillSelect("#appointment-patient", state.patients, (item) => `${item.first_name} ${item.last_name}`)
  fillSelect("#appointment-doctor", state.doctors, (item) => `${item.name} - ${item.specialization}`)
  fillSelect("#diagnosis-patient", state.patients, (item) => `${item.first_name} ${item.last_name}`)
  fillSelect("#diagnosis-doctor", state.doctors, (item) => `${item.name} - ${item.specialization}`)
  fillSelect("#prescription-diagnosis", state.diagnoses, (item) => `${item.patient_name} / ${item.diagnosis}`)
  fillSelect("#prescription-medication", state.medications, (item) => item.name)
}

function fillSelect(selector, items, getLabel) {
  const select = document.querySelector(selector)
  if (!select) return
  select.innerHTML = [`<option value="">${text.labels.select}</option>`]
    .concat(items.map((item) => `<option value="${item.id}">${getLabel(item)}</option>`))
    .join("")
}

function renderTables() {
  if (!refs.patientsTable || !refs.appointmentsTable || !refs.diagnosesTable || !refs.prescriptionsTable) return

  refs.patientsTable.innerHTML = tableMarkup(
    ["รหัส", "ชื่อ - นามสกุล", "เพศ", "เบอร์โทร", "แพ้ยา", "การจัดการ"],
    state.patients.map((item) => [
      item.patient_code,
      `${item.first_name} ${item.last_name}`,
      translateGender(item.gender),
      item.phone || "-",
      item.allergy_note || "-",
      patientActionsMarkup(item.id)
    ])
  )

  refs.appointmentsTable.innerHTML = tableMarkup(
    ["ผู้ป่วย", "แพทย์", "วันนัด", "สถานะ"],
    state.appointments.map((item) => [
      item.patient_name,
      item.doctor_name,
      formatDate(item.appointment_date),
      translateStatus(item.status)
    ])
  )

  refs.diagnosesTable.innerHTML = tableMarkup(
    ["ผู้ป่วย", "แพทย์", "การวินิจฉัย", "การรักษา"],
    state.diagnoses.map((item) => [item.patient_name, item.doctor_name, item.diagnosis, item.treatment])
  )

  refs.prescriptionsTable.innerHTML = tableMarkup(
    ["ผู้ป่วย", "ยา", "ขนาดยา", "ระยะเวลา", "วิธีใช้"],
    state.prescriptions.map((item) => [item.patient_name, item.medication_name, item.dosage, item.duration_text || "-", item.instructions || "-"])
  )
}

function tableMarkup(headers, rows) {
  const head = `<tr>${headers.map((header) => `<th>${header}</th>`).join("")}</tr>`
  const body = rows.length
    ? rows.map((row) => `<tr>${row.map((cell) => `<td>${cell}</td>`).join("")}</tr>`).join("")
    : `<tr><td colspan="${headers.length}">ยังไม่มีข้อมูล</td></tr>`
  return `<thead>${head}</thead><tbody>${body}</tbody>`
}

function patientActionsMarkup(patientId) {
  return `
    <div class="action-group">
      <button type="button" class="action-btn view" onclick="viewPatient(${patientId})">ดู</button>
      <button type="button" class="action-btn edit" onclick="editPatient(${patientId})">แก้ไข</button>
      <button type="button" class="action-btn delete" onclick="deletePatient(${patientId})">ลบ</button>
    </div>
  `
}

function showMessage(message, isError = false) {
  if (!refs.messageBox) return
  refs.messageBox.textContent = message
  refs.messageBox.classList.remove("hidden", "error")
  if (isError) refs.messageBox.classList.add("error")
}

function formatDate(value) {
  return new Date(value).toLocaleString("th-TH")
}

function translateStatus(status) {
  return text.status[status] || status
}

function translateGender(gender) {
  return text.gender[gender] || gender
}

function translateRole(role) {
  if (role === "admin") return "ผู้ดูแลระบบ"
  if (role === "doctor") return "แพทย์"
  if (role === "staff") return "เจ้าหน้าที่"
  return role
}

function logout() {
  localStorage.removeItem("clinic_token")
  localStorage.removeItem("clinic_user")
  window.location.replace("/login.html")
}

async function viewPatient(patientId) {
  try {
    const patient = await request(`/patients/${patientId}`)
    alert([
      `รหัส: ${patient.patient_code}`,
      `ชื่อ: ${patient.first_name} ${patient.last_name}`,
      `เพศ: ${translateGender(patient.gender)}`,
      `วันเกิด: ${patient.birth_date?.slice(0, 10) || "-"}`,
      `เบอร์โทร: ${patient.phone || "-"}`,
      `แพ้ยา: ${patient.allergy_note || "-"}`
    ].join("\n"))
  } catch (error) {
    showMessage(error.message, true)
  }
}

function editPatient(patientId) {
  const patient = state.patients.find((item) => item.id === patientId)
  if (!patient || !refs.patientForm) return

  state.editingPatientId = patientId
  refs.patientForm.first_name.value = patient.first_name
  refs.patientForm.last_name.value = patient.last_name
  refs.patientForm.gender.value = patient.gender
  refs.patientForm.birth_date.value = patient.birth_date ? patient.birth_date.slice(0, 10) : ""
  refs.patientForm.phone.value = patient.phone || ""
  refs.patientForm.allergy_note.value = patient.allergy_note || ""
  if (refs.patientFormTitle) refs.patientFormTitle.textContent = "แก้ไขข้อมูลผู้ป่วย"
  if (refs.patientSubmitButton) refs.patientSubmitButton.textContent = "บันทึกการแก้ไข"
  if (refs.patientCancelButton) refs.patientCancelButton.classList.remove("hidden")
}

async function deletePatient(patientId) {
  const confirmed = window.confirm("ต้องการลบผู้ป่วยพร้อมประวัติที่เกี่ยวข้องทั้งหมดใช่หรือไม่")
  if (!confirmed) return

  try {
    await request(`/patients/${patientId}`, { method: "DELETE" })
    showMessage("ลบผู้ป่วยและประวัติที่เกี่ยวข้องเรียบร้อย")
    if (state.editingPatientId === patientId) resetPatientForm()
    loadAllData()
  } catch (error) {
    showMessage(error.message || "ลบข้อมูลไม่สำเร็จ", true)
  }
}

function resetPatientForm() {
  state.editingPatientId = null
  if (!refs.patientForm) return
  refs.patientForm.reset()
  if (refs.patientFormTitle) refs.patientFormTitle.textContent = "เพิ่มผู้ป่วย"
  if (refs.patientSubmitButton) refs.patientSubmitButton.textContent = "บันทึกผู้ป่วย"
  if (refs.patientCancelButton) refs.patientCancelButton.classList.add("hidden")
}

window.viewPatient = viewPatient
window.editPatient = editPatient
window.deletePatient = deletePatient
