DROP TABLE IF EXISTS prescriptions;
DROP TABLE IF EXISTS diagnoses;
DROP TABLE IF EXISTS appointments;
DROP TABLE IF EXISTS medications;
DROP TABLE IF EXISTS doctors;
DROP TABLE IF EXISTS patients;
DROP TABLE IF EXISTS users;

CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role ENUM('admin', 'doctor', 'staff') NOT NULL DEFAULT 'staff',
    full_name VARCHAR(150),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE doctors (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    specialization VARCHAR(150) NOT NULL,
    phone VARCHAR(30),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE patients (
    id INT AUTO_INCREMENT PRIMARY KEY,
    patient_code VARCHAR(50) NOT NULL UNIQUE,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    gender ENUM('male', 'female', 'other') NOT NULL,
    birth_date DATE NOT NULL,
    phone VARCHAR(30),
    allergy_note TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE appointments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    patient_id INT NOT NULL,
    doctor_id INT NOT NULL,
    appointment_date DATETIME NOT NULL,
    status ENUM('scheduled', 'completed', 'cancelled') NOT NULL DEFAULT 'scheduled',
    note TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_appointments_patient FOREIGN KEY (patient_id) REFERENCES patients(id),
    CONSTRAINT fk_appointments_doctor FOREIGN KEY (doctor_id) REFERENCES doctors(id)
);

CREATE TABLE diagnoses (
    id INT AUTO_INCREMENT PRIMARY KEY,
    appointment_id INT NULL UNIQUE,
    patient_id INT NOT NULL,
    doctor_id INT NOT NULL,
    chief_complaint TEXT,
    diagnosis TEXT NOT NULL,
    treatment TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_diagnoses_appointment FOREIGN KEY (appointment_id) REFERENCES appointments(id),
    CONSTRAINT fk_diagnoses_patient FOREIGN KEY (patient_id) REFERENCES patients(id),
    CONSTRAINT fk_diagnoses_doctor FOREIGN KEY (doctor_id) REFERENCES doctors(id)
);

CREATE TABLE medications (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(150) NOT NULL UNIQUE,
    unit VARCHAR(50),
    description TEXT
);

CREATE TABLE prescriptions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    diagnosis_id INT NOT NULL,
    medication_id INT NOT NULL,
    dosage VARCHAR(100) NOT NULL,
    duration_text VARCHAR(100),
    instructions TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_prescriptions_diagnosis FOREIGN KEY (diagnosis_id) REFERENCES diagnoses(id),
    CONSTRAINT fk_prescriptions_medication FOREIGN KEY (medication_id) REFERENCES medications(id)
);

INSERT INTO users (username, password, role, full_name) VALUES
('admin', '$2b$10$FLR4skcNsdgemGKMhZJDMuEcO.MSqeOrNmIM72mmZBzDUQoXajrmu', 'admin', 'System Admin'),
('doctor1', '$2b$10$FLR4skcNsdgemGKMhZJDMuEcO.MSqeOrNmIM72mmZBzDUQoXajrmu', 'doctor', 'Dr. Demo'),
('staff1', '$2b$10$FLR4skcNsdgemGKMhZJDMuEcO.MSqeOrNmIM72mmZBzDUQoXajrmu', 'staff', 'Front Desk');

INSERT INTO doctors (name, specialization, phone) VALUES
('Dr. Anan', 'General Medicine', '0811111111'),
('Dr. Mali', 'Pediatrics', '0822222222');

INSERT INTO patients (patient_code, first_name, last_name, gender, birth_date, phone, allergy_note) VALUES
('PT-1001', 'Somchai', 'Jaidee', 'male', '1990-04-15', '0891234567', 'Penicillin'),
('PT-1002', 'Suda', 'Rakdee', 'female', '1988-09-01', '0862345678', 'None');

INSERT INTO appointments (patient_id, doctor_id, appointment_date, status, note) VALUES
(1, 1, '2026-03-20 09:30:00', 'scheduled', 'Follow-up visit'),
(2, 2, '2026-03-15 13:30:00', 'completed', 'Checked symptoms');

INSERT INTO diagnoses (appointment_id, patient_id, doctor_id, chief_complaint, diagnosis, treatment) VALUES
(2, 2, 2, 'Fever and cough', 'Upper respiratory tract infection', 'Rest and medication');

INSERT INTO medications (name, unit, description) VALUES
('Paracetamol', 'tablet', 'Pain and fever relief'),
('Amoxicillin', 'capsule', 'Antibiotic');

INSERT INTO prescriptions (diagnosis_id, medication_id, dosage, duration_text, instructions) VALUES
(1, 1, '1 tablet', '5 days', 'Take after meals'),
(1, 2, '1 capsule', '7 days', 'Take every 8 hours');
