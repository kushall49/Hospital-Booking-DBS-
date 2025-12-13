-- ============================================
-- HOSPITAL MANAGEMENT SYSTEM - DATABASE QUERIES
-- Complete Database Structure & Operations
-- ============================================

-- ============================================
-- 1. DATABASE STRUCTURE
-- ============================================

-- Show all tables
SHOW TABLES;

-- Users Table Structure (Login/Authentication)
DESCRIBE users;
SELECT * FROM users;

-- Patients Table Structure
DESCRIBE patients;
SELECT * FROM patients;

-- Doctors Table Structure
DESCRIBE doctors;
SELECT * FROM doctors;

-- Appointments Table Structure
DESCRIBE appointments;
SELECT * FROM appointments;

-- ============================================
-- 2. USER REGISTRATION (SIGNUP) FLOW
-- ============================================

-- PATIENT SIGNUP EXAMPLE:
-- Step 1: Create user account
INSERT INTO users (id, email, password, role, active, created_at, updated_at)
VALUES (UUID(), 'newpatient@example.com', '$2b$10$hashedpassword', 'PATIENT', true, NOW(), NOW());

-- Step 2: Create patient profile (linked to user)
INSERT INTO patients (id, user_id, first_name, last_name, dob, gender, blood_group, phone, address, emergency_contact, created_at, updated_at)
VALUES (
    UUID(),
    (SELECT id FROM users WHERE email = 'newpatient@example.com'),
    'John',
    'Doe',
    '1990-01-01',
    'MALE',
    'O_POSITIVE',
    '1234567890',
    '123 Main St',
    '{"name":"Emergency Contact","phone":"0987654321","relationship":"Spouse"}',
    NOW(),
    NOW()
);

-- DOCTOR SIGNUP EXAMPLE:
-- Step 1: Create user account
INSERT INTO users (id, email, password, role, active, created_at, updated_at)
VALUES (UUID(), 'newdoctor@example.com', '$2b$10$hashedpassword', 'DOCTOR', true, NOW(), NOW());

-- Step 2: Create doctor profile
INSERT INTO doctors (id, user_id, first_name, last_name, specialization, license_number, phone, bio, availability, created_at, updated_at)
VALUES (
    UUID(),
    (SELECT id FROM users WHERE email = 'newdoctor@example.com'),
    'Jane',
    'Smith',
    'Cardiology',
    'MD-12345',
    '5555555555',
    'Experienced cardiologist with 10 years of practice',
    '{"monday":[{"start":"09:00","end":"17:00"}],"tuesday":[{"start":"09:00","end":"17:00"}]}',
    NOW(),
    NOW()
);

-- ============================================
-- 3. USER LOGIN FLOW
-- ========================== ==================

-- Check if user exists and get credentials
SELECT id, email, password, role, active 
FROM users 
WHERE email = 'admin@hospital.com';

-- Get complete user profile after login (ADMIN)
SELECT u.id, u.email, u.role, u.active
FROM users u
WHERE u.id = '1f1987a7-072e-47da-9419-7a72c470970e';

-- Get complete user profile after login (PATIENT)
SELECT 
    u.id as user_id,
    u.email,
    u.role,
    p.id as patient_id,
    p.first_name,
    p.last_name,
    p.phone,
    p.dob,
    p.gender,
    p.blood_group,
    p.address,
    p.emergency_contact
FROM users u
LEFT JOIN patients p ON u.id = p.user_id
WHERE u.email = 'kushal@gmail.com';

-- Get complete user profile after login (DOCTOR)
SELECT 
    u.id as user_id,
    u.email,
    u.role,
    d.id as doctor_id,
    d.first_name,
    d.last_name,
    d.specialization,
    d.license_number,
    d.phone,
    d.bio,
    d.availability
FROM users u
LEFT JOIN doctors d ON u.id = d.user_id
WHERE u.email = 'white@gmail.com';

-- ============================================
-- 4. APPOINTMENT BOOKING FLOW
-- ============================================

-- Step 1: Get list of available doctors
SELECT 
    d.id,
    d.first_name,
    d.last_name,
    d.specialization,
    d.license_number,
    d.phone,
    d.availability,
    u.email,
    u.active
FROM doctors d
INNER JOIN users u ON d.user_id = u.id
WHERE u.active = true
ORDER BY d.created_at DESC;

-- Step 2: Create new appointment
INSERT INTO appointments (id, patient_id, doctor_id, scheduled_start, scheduled_end, status, reason, created_by, created_at, updated_at)
VALUES (
    UUID(),
    'e95be3ac-e9fe-45af-8c73-aefc159940cd', -- Patient ID
    'b05c0b25-9d07-420a-b1a1-b418272106e5', -- Doctor ID
    '2025-12-15 10:00:00',                  -- Start time
    '2025-12-15 11:00:00',                  -- End time
    'SCHEDULED',                             -- Status
    'Regular checkup',                       -- Reason
    'e95be3ac-e9fe-45af-8c73-aefc159940cd', -- Created by (patient)
    NOW(),
    NOW()
);

-- Step 3: View created appointment with patient and doctor details
SELECT 
    a.id,
    a.scheduled_start,
    a.scheduled_end,
    a.status,
    a.reason,
    a.notes,
    p.first_name as patient_first_name,
    p.last_name as patient_last_name,
    p.phone as patient_phone,
    d.first_name as doctor_first_name,
    d.last_name as doctor_last_name,
    d.specialization
FROM appointments a
INNER JOIN patients p ON a.patient_id = p.id
INNER JOIN doctors d ON a.doctor_id = d.id
WHERE a.id = 'appointment_id_here';

-- ============================================
-- 5. VIEW APPOINTMENTS (DIFFERENT ROLES)
-- ============================================

-- PATIENT VIEW: Get all appointments for logged-in patient
SELECT 
    a.id,
    a.scheduled_start,
    a.scheduled_end,
    a.status,
    a.reason,
    a.notes,
    d.first_name as doctor_first_name,
    d.last_name as doctor_last_name,
    d.specialization
FROM appointments a
INNER JOIN doctors d ON a.doctor_id = d.id
WHERE a.patient_id = 'e95be3ac-e9fe-45af-8c73-aefc159940cd'
ORDER BY a.scheduled_start DESC;

-- DOCTOR VIEW: Get all appointments for logged-in doctor
SELECT 
    a.id,
    a.scheduled_start,
    a.scheduled_end,
    a.status,
    a.reason,
    a.notes,
    p.first_name as patient_first_name,
    p.last_name as patient_last_name,
    p.phone as patient_phone
FROM appointments a
INNER JOIN patients p ON a.patient_id = p.id
WHERE a.doctor_id = 'b05c0b25-9d07-420a-b1a1-b418272106e5'
ORDER BY a.scheduled_start DESC;

-- ADMIN VIEW: Get all appointments with full details
SELECT 
    a.id,
    a.scheduled_start,
    a.scheduled_end,
    a.status,
    a.reason,
    a.notes,
    p.first_name as patient_first_name,
    p.last_name as patient_last_name,
    p.phone as patient_phone,
    d.first_name as doctor_first_name,
    d.last_name as doctor_last_name,
    d.specialization
FROM appointments a
INNER JOIN patients p ON a.patient_id = p.id
INNER JOIN doctors d ON a.doctor_id = d.id
ORDER BY a.scheduled_start DESC;

-- Filter appointments by status
SELECT 
    a.id,
    a.scheduled_start,
    a.scheduled_end,
    a.status,
    a.reason,
    p.first_name as patient_first_name,
    p.last_name as patient_last_name,
    d.first_name as doctor_first_name,
    d.last_name as doctor_last_name,
    d.specialization
FROM appointments a
INNER JOIN patients p ON a.patient_id = p.id
INNER JOIN doctors d ON a.doctor_id = d.id
WHERE a.status = 'SCHEDULED' -- Can be: SCHEDULED, COMPLETED, CANCELLED, NO_SHOW
ORDER BY a.scheduled_start DESC;

-- ============================================
-- 6. MARK APPOINTMENT AS COMPLETED (DOCTOR)
-- ============================================

-- Update appointment status to COMPLETED
UPDATE appointments 
SET status = 'COMPLETED', 
    updated_at = NOW()
WHERE id = 'cd0847f2-346c-4d1a-8404-08101eee3a2e'
AND doctor_id = 'b05c0b25-9d07-420a-b1a1-b418272106e5'; -- Ensure only doctor can mark

-- Add notes when completing
UPDATE appointments 
SET status = 'COMPLETED',
    notes = 'Patient responded well to treatment. Follow-up in 2 weeks.',
    updated_at = NOW()
WHERE id = 'cd0847f2-346c-4d1a-8404-08101eee3a2e';

-- Verify completion
SELECT 
    a.id,
    a.status,
    a.notes,
    a.updated_at,
    p.first_name as patient_name,
    d.first_name as doctor_name
FROM appointments a
INNER JOIN patients p ON a.patient_id = p.id
INNER JOIN doctors d ON a.doctor_id = d.id
WHERE a.id = 'cd0847f2-346c-4d1a-8404-08101eee3a2e';

-- ============================================
-- 7. CANCEL APPOINTMENT (PATIENT/ADMIN)
-- ============================================

-- Cancel appointment
UPDATE appointments 
SET status = 'CANCELLED',
    updated_at = NOW()
WHERE id = 'appointment_id_here'
AND patient_id = 'e95be3ac-e9fe-45af-8c73-aefc159940cd'; -- Ensure only patient can cancel

-- Verify cancellation
SELECT 
    a.id,
    a.status,
    a.scheduled_start,
    p.first_name as patient_name,
    d.first_name as doctor_name
FROM appointments a
INNER JOIN patients p ON a.patient_id = p.id
INNER JOIN doctors d ON a.doctor_id = d.id
WHERE a.id = 'appointment_id_here';

-- ============================================
-- 8. DASHBOARD STATISTICS
-- ============================================

-- Count total patients
SELECT COUNT(*) as total_patients FROM patients;

-- Count total doctors
SELECT COUNT(*) as total_doctors FROM doctors;

-- Count total appointments
SELECT COUNT(*) as total_appointments FROM appointments;

-- Count today's appointments
SELECT COUNT(*) as today_appointments 
FROM appointments 
WHERE DATE(scheduled_start) = CURDATE();

-- Count appointments by status
SELECT 
    status,
    COUNT(*) as count
FROM appointments
GROUP BY status;

-- Get today's scheduled appointments with details
SELECT 
    a.id,
    a.scheduled_start,
    a.scheduled_end,
    a.status,
    p.first_name as patient_first_name,
    p.last_name as patient_last_name,
    d.first_name as doctor_first_name,
    d.last_name as doctor_last_name,
    d.specialization
FROM appointments a
INNER JOIN patients p ON a.patient_id = p.id
INNER JOIN doctors d ON a.doctor_id = d.id
WHERE DATE(a.scheduled_start) = CURDATE()
ORDER BY a.scheduled_start;

-- ============================================
-- 9. VIEW ALL PATIENTS (ADMIN/DOCTOR)
-- ============================================

SELECT 
    p.id,
    p.first_name,
    p.last_name,
    p.dob,
    p.gender,
    p.blood_group,
    p.phone,
    p.address,
    p.emergency_contact,
    u.email,
    u.active,
    p.created_at
FROM patients p
INNER JOIN users u ON p.user_id = u.id
ORDER BY p.created_at DESC;

-- Count total appointments for each patient
SELECT 
    p.id,
    p.first_name,
    p.last_name,
    COUNT(a.id) as total_appointments
FROM patients p
LEFT JOIN appointments a ON p.id = a.patient_id
GROUP BY p.id, p.first_name, p.last_name
ORDER BY total_appointments DESC;

-- ============================================
-- 10. VIEW ALL DOCTORS (ADMIN/PATIENT)
-- ============================================

SELECT 
    d.id,
    d.first_name,
    d.last_name,
    d.specialization,
    d.license_number,
    d.phone,
    d.bio,
    d.availability,
    u.email,
    u.active,
    d.created_at
FROM doctors d
INNER JOIN users u ON d.user_id = u.id
ORDER BY d.created_at DESC;

-- Count total appointments for each doctor
SELECT 
    d.id,
    d.first_name,
    d.last_name,
    d.specialization,
    COUNT(a.id) as total_appointments
FROM doctors d
LEFT JOIN appointments a ON d.id = a.doctor_id
GROUP BY d.id, d.first_name, d.last_name, d.specialization
ORDER BY total_appointments DESC;

-- ============================================
-- 11. SEARCH & FILTER QUERIES
-- ============================================

-- Search patients by name
SELECT 
    p.id,
    p.first_name,
    p.last_name,
    p.phone,
    u.email
FROM patients p
INNER JOIN users u ON p.user_id = u.id
WHERE p.first_name LIKE '%Kushal%' 
   OR p.last_name LIKE '%Kushal%';

-- Search doctors by specialization
SELECT 
    d.id,
    d.first_name,
    d.last_name,
    d.specialization,
    d.phone
FROM doctors d
WHERE d.specialization LIKE '%Cardio%';

-- Get appointments for a specific date range
SELECT 
    a.id,
    a.scheduled_start,
    a.status,
    p.first_name as patient_name,
    d.first_name as doctor_name
FROM appointments a
INNER JOIN patients p ON a.patient_id = p.id
INNER JOIN doctors d ON a.doctor_id = d.id
WHERE a.scheduled_start BETWEEN '2025-12-01' AND '2025-12-31'
ORDER BY a.scheduled_start;

-- ============================================
-- 12. COMPLETE DATA FLOW VISUALIZATION
-- ============================================

-- See everything connected: User -> Patient/Doctor -> Appointments
SELECT 
    u.email,
    u.role,
    CASE 
        WHEN u.role = 'PATIENT' THEN CONCAT(p.first_name, ' ', p.last_name)
        WHEN u.role = 'DOCTOR' THEN CONCAT(d.first_name, ' ', d.last_name)
        ELSE 'Admin User'
    END as full_name,
    CASE 
        WHEN u.role = 'DOCTOR' THEN d.specialization
        ELSE NULL
    END as specialization,
    COUNT(DISTINCT CASE WHEN u.role = 'PATIENT' THEN a_patient.id END) as appointments_as_patient,
    COUNT(DISTINCT CASE WHEN u.role = 'DOCTOR' THEN a_doctor.id END) as appointments_as_doctor
FROM users u
LEFT JOIN patients p ON u.id = p.user_id
LEFT JOIN doctors d ON u.id = d.user_id
LEFT JOIN appointments a_patient ON p.id = a_patient.patient_id
LEFT JOIN appointments a_doctor ON d.id = a_doctor.doctor_id
GROUP BY u.id, u.email, u.role, full_name, specialization;

-- ============================================
-- 13. CURRENT DATABASE STATE
-- ============================================

-- Show current users
SELECT 
    email,
    role,
    active,
    created_at
FROM users
ORDER BY created_at;

-- Show current patients with appointment counts
SELECT 
    p.first_name,
    p.last_name,
    p.phone,
    p.blood_group,
    u.email,
    COUNT(a.id) as total_appointments
FROM patients p
INNER JOIN users u ON p.user_id = u.id
LEFT JOIN appointments a ON p.id = a.patient_id
GROUP BY p.id, p.first_name, p.last_name, p.phone, p.blood_group, u.email;

-- Show current doctors with appointment counts
SELECT 
    d.first_name,
    d.last_name,
    d.specialization,
    d.phone,
    u.email,
    COUNT(a.id) as total_appointments
FROM doctors d
INNER JOIN users u ON d.user_id = u.id
LEFT JOIN appointments a ON d.id = a.doctor_id
GROUP BY d.id, d.first_name, d.last_name, d.specialization, d.phone, u.email;

-- Show all appointments with complete details
SELECT 
    a.id as appointment_id,
    a.scheduled_start,
    a.scheduled_end,
    a.status,
    a.reason,
    CONCAT(p.first_name, ' ', p.last_name) as patient_name,
    p.phone as patient_phone,
    CONCAT('Dr. ', d.first_name, ' ', d.last_name) as doctor_name,
    d.specialization,
    a.created_at as booked_on,
    a.updated_at as last_updated
FROM appointments a
INNER JOIN patients p ON a.patient_id = p.id
INNER JOIN doctors d ON a.doctor_id = d.id
ORDER BY a.scheduled_start DESC;

-- ============================================
-- 14. RELATIONSHIPS & CONSTRAINTS
-- ============================================

-- Show foreign key relationships
SELECT 
    TABLE_NAME,
    COLUMN_NAME,
    CONSTRAINT_NAME,
    REFERENCED_TABLE_NAME,
    REFERENCED_COLUMN_NAME
FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE
WHERE TABLE_SCHEMA = 'hospital_db'
AND REFERENCED_TABLE_NAME IS NOT NULL;

-- ============================================
-- END OF QUERIES
-- ============================================
