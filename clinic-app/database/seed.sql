-- ============================================================================
-- Clinic Records Management System - Sample Seed Data
-- ============================================================================
-- Inserts 6 patients, 4 doctors, and 10 appointments for testing and demo.
-- ============================================================================

USE clinic_db;

-- Clear existing data and reset auto-increment counters
SET FOREIGN_KEY_CHECKS = 0;
TRUNCATE TABLE appointments;
TRUNCATE TABLE doctors;
TRUNCATE TABLE patients;
SET FOREIGN_KEY_CHECKS = 1;

-- ----------------------------------------------------------------------------
-- Sample Patients (6 rows)
-- ----------------------------------------------------------------------------
INSERT INTO patients (name, age, gender, phone, address) VALUES
  ('Aarav Sharma', 29, 'Male', '9876543210', '14 MG Road, Bengaluru'),
  ('Priya Nair', 34, 'Female', '9845012345', '22 Indiranagar, Bengaluru'),
  ('Rohan Verma', 45, 'Male', '9900112233', '88 Koramangala 4th Block, Bengaluru'),
  ('Sneha Kulkarni', 23, 'Female', '9731234567', '5 Jayanagar, Bengaluru'),
  ('Vikram Patel', 58, 'Male', '9880998877', '31 Whitefield Main Rd, Bengaluru'),
  ('Meera Iyer', 41, 'Female', '9611223344', '19 Malleshwaram, Bengaluru');

-- ----------------------------------------------------------------------------
-- Sample Doctors (4 rows)
-- ----------------------------------------------------------------------------
INSERT INTO doctors (name, specialization, phone, email) VALUES
  ('Dr. Ananya Rao', 'Cardiology', '9811122233', 'ananya.rao@cliniccare.in'),
  ('Dr. Siddharth Menon', 'General Medicine', '9822233344', 'siddharth.menon@cliniccare.in'),
  ('Dr. Kavita Deshmukh', 'Dermatology', '9833344455', 'kavita.deshmukh@cliniccare.in'),
  ('Dr. Arjun Reddy', 'Orthopedics', '9844455566', 'arjun.reddy@cliniccare.in');

-- ----------------------------------------------------------------------------
-- Sample Appointments (10 rows)
-- ----------------------------------------------------------------------------
INSERT INTO appointments (patient_id, doctor_id, appointment_date, appointment_time, reason, status) VALUES
  (1, 2, '2026-12-01', '09:30:00', 'Seasonal fever and sore throat', 'Scheduled'),
  (2, 1, '2026-12-01', '10:15:00', 'Routine blood pressure checkup', 'Completed'),
  (3, 4, '2026-12-01', '11:00:00', 'Lower back pain consultation', 'Scheduled'),
  (4, 3, '2026-12-02', '14:00:00', 'Allergic skin rash follow-up', 'Completed'),
  (5, 1, '2026-12-02', '15:30:00', 'ECG review and chest discomfort', 'Scheduled'),
  (6, 2, '2026-12-03', '10:00:00', 'Annual health screening', 'Scheduled'),
  (1, 3, '2026-12-03', '16:00:00', 'Dry skin and scalp check', 'Cancelled'),
  (2, 2, '2026-12-04', '11:30:00', 'Migraine and fatigue', 'Scheduled'),
  (5, 4, '2026-12-04', '12:15:00', 'Knee joint stiffness', 'Completed'),
  (3, 1, '2026-12-05', '09:45:00', 'Cholesterol report discussion', 'Scheduled');

