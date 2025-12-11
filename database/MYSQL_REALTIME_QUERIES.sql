-- =====================================================
-- MYSQL REAL-TIME MONITORING QUERIES
-- Use these queries to see changes as they happen
-- =====================================================

-- =====================================================
-- 1️⃣ WATCH RECENT LOGINS (Refresh every few seconds)
-- =====================================================

-- Shows last 5 login attempts with details
SELECT 
    al.created_at AS login_time,
    u.email,
    u.role,
    al.ip_address,
    al.details->>'$.success' AS success,
    al.details->>'$.method' AS method,
    TIMESTAMPDIFF(SECOND, al.created_at, NOW()) AS seconds_ago
FROM audit_logs al
JOIN users u ON al.user_id = u.id
WHERE al.action = 'LOGIN'
ORDER BY al.created_at DESC
LIMIT 5;

-- =====================================================
-- 2️⃣ WATCH APPOINTMENTS (See new bookings instantly)
-- =====================================================

-- Shows appointments created in last 10 minutes
SELECT 
    a.id,
    a.created_at,
    a.scheduled_start,
    a.status,
    a.reason,
    CONCAT(p.first_name, ' ', p.last_name) AS patient_name,
    CONCAT(d.first_name, ' ', d.last_name) AS doctor_name,
    d.specialization,
    TIMESTAMPDIFF(MINUTE, a.created_at, NOW()) AS minutes_ago
FROM appointments a
JOIN patients p ON a.patient_id = p.id
JOIN doctors d ON a.doctor_id = d.id
WHERE a.created_at > DATE_SUB(NOW(), INTERVAL 10 MINUTE)
ORDER BY a.created_at DESC;

-- =====================================================
-- 3️⃣ WATCH APPOINTMENT STATUS CHANGES
-- =====================================================

-- Shows recently updated appointments
SELECT 
    a.id,
    a.status,
    a.updated_at,
    CONCAT(p.first_name, ' ', p.last_name) AS patient,
    CONCAT(d.first_name, ' ', d.last_name) AS doctor,
    a.notes,
    TIMESTAMPDIFF(SECOND, a.updated_at, a.created_at) AS seconds_to_update
FROM appointments a
JOIN patients p ON a.patient_id = p.id
JOIN doctors d ON a.doctor_id = d.id
WHERE a.updated_at > DATE_SUB(NOW(), INTERVAL 10 MINUTE)
ORDER BY a.updated_at DESC;

-- =====================================================
-- 4️⃣ WATCH NEW PRESCRIPTIONS
-- =====================================================

-- Shows prescriptions created in last 10 minutes with medication count
SELECT 
    pr.id,
    pr.issued_at,
    CONCAT(p.first_name, ' ', p.last_name) AS patient,
    CONCAT(d.first_name, ' ', d.last_name) AS doctor,
    COUNT(pri.id) AS medication_count,
    pr.notes,
    TIMESTAMPDIFF(MINUTE, pr.issued_at, NOW()) AS minutes_ago
FROM prescriptions pr
JOIN patients p ON pr.patient_id = p.id
JOIN doctors d ON pr.doctor_id = d.id
LEFT JOIN prescription_items pri ON pr.id = pri.prescription_id
WHERE pr.issued_at > DATE_SUB(NOW(), INTERVAL 10 MINUTE)
GROUP BY pr.id
ORDER BY pr.issued_at DESC;

-- =====================================================
-- 5️⃣ WATCH NEW PATIENTS (Registrations)
-- =====================================================

-- Shows patients registered in last 10 minutes
SELECT 
    p.id,
    p.created_at,
    CONCAT(p.first_name, ' ', p.last_name) AS full_name,
    p.dob,
    p.gender,
    p.blood_group,
    p.phone,
    u.email,
    TIMESTAMPDIFF(MINUTE, p.created_at, NOW()) AS minutes_ago
FROM patients p
JOIN users u ON p.user_id = u.id
WHERE p.created_at > DATE_SUB(NOW(), INTERVAL 10 MINUTE)
ORDER BY p.created_at DESC;

-- =====================================================
-- 6️⃣ WATCH ALL RECENT ACTIVITY (Audit Trail)
-- =====================================================

-- Shows last 20 actions across the entire system
SELECT 
    al.created_at,
    al.action,
    al.resource,
    u.email AS performed_by,
    u.role,
    al.ip_address,
    CASE 
        WHEN al.details->>'$.patientId' IS NOT NULL 
        THEN CONCAT('Patient: ', al.details->>'$.patientId')
        WHEN al.details->>'$.appointmentId' IS NOT NULL 
        THEN CONCAT('Appointment: ', al.details->>'$.appointmentId')
        WHEN al.details->>'$.prescriptionId' IS NOT NULL 
        THEN CONCAT('Prescription: ', al.details->>'$.prescriptionId')
        ELSE 'No specific resource'
    END AS affected_resource,
    TIMESTAMPDIFF(SECOND, al.created_at, NOW()) AS seconds_ago
FROM audit_logs al
JOIN users u ON al.user_id = u.id
ORDER BY al.created_at DESC
LIMIT 20;

-- =====================================================
-- 7️⃣ BEFORE/AFTER COMPARISON - Appointments
-- =====================================================

-- Run this BEFORE you book an appointment
-- Save the result, then run again AFTER booking
SELECT 
    COUNT(*) AS total_appointments,
    SUM(CASE WHEN status = 'SCHEDULED' THEN 1 ELSE 0 END) AS scheduled,
    SUM(CASE WHEN status = 'COMPLETED' THEN 1 ELSE 0 END) AS completed,
    SUM(CASE WHEN status = 'CANCELLED' THEN 1 ELSE 0 END) AS cancelled,
    MAX(created_at) AS last_appointment_created
FROM appointments;

-- =====================================================
-- 8️⃣ BEFORE/AFTER COMPARISON - Database Row Counts
-- =====================================================

-- Run this to see total rows in each table
-- Run again after operations to see what changed
SELECT 
    'users' AS table_name, 
    COUNT(*) AS row_count 
FROM users

UNION ALL

SELECT 
    'patients' AS table_name, 
    COUNT(*) AS row_count 
FROM patients

UNION ALL

SELECT 
    'doctors' AS table_name, 
    COUNT(*) AS row_count 
FROM doctors

UNION ALL

SELECT 
    'appointments' AS table_name, 
    COUNT(*) AS row_count 
FROM appointments

UNION ALL

SELECT 
    'prescriptions' AS table_name, 
    COUNT(*) AS row_count 
FROM prescriptions

UNION ALL

SELECT 
    'prescription_items' AS table_name, 
    COUNT(*) AS row_count 
FROM prescription_items

UNION ALL

SELECT 
    'audit_logs' AS table_name, 
    COUNT(*) AS row_count 
FROM audit_logs;

-- =====================================================
-- 9️⃣ WATCH SPECIFIC PATIENT'S ACTIVITY
-- =====================================================

-- Replace 'patient-profile-0001' with actual patient ID
-- Shows everything related to one patient
SELECT 
    'Appointment' AS type,
    a.created_at AS timestamp,
    a.status AS status,
    CONCAT(d.first_name, ' ', d.last_name) AS with_doctor,
    a.reason AS details
FROM appointments a
JOIN doctors d ON a.doctor_id = d.id
WHERE a.patient_id = 'patient-profile-0001'

UNION ALL

SELECT 
    'Prescription' AS type,
    pr.issued_at AS timestamp,
    'ISSUED' AS status,
    CONCAT(d.first_name, ' ', d.last_name) AS with_doctor,
    GROUP_CONCAT(pri.medicine_name SEPARATOR ', ') AS details
FROM prescriptions pr
JOIN doctors d ON pr.doctor_id = d.id
LEFT JOIN prescription_items pri ON pr.id = pri.prescription_id
WHERE pr.patient_id = 'patient-profile-0001'
GROUP BY pr.id

ORDER BY timestamp DESC;

-- =====================================================
-- 🔟 WATCH DOCTOR'S SCHEDULE CHANGES
-- =====================================================

-- Replace 'doctor-profile-0001' with actual doctor ID
-- Shows appointments for specific doctor
SELECT 
    a.id,
    DATE(a.scheduled_start) AS appointment_date,
    TIME(a.scheduled_start) AS start_time,
    TIME(a.scheduled_end) AS end_time,
    a.status,
    CONCAT(p.first_name, ' ', p.last_name) AS patient,
    p.phone AS patient_phone,
    a.reason,
    CASE 
        WHEN a.created_at > DATE_SUB(NOW(), INTERVAL 5 MINUTE) 
        THEN '🆕 NEW' 
        ELSE '' 
    END AS new_flag
FROM appointments a
JOIN patients p ON a.patient_id = p.id
WHERE a.doctor_id = 'doctor-profile-0001'
  AND a.scheduled_start >= CURDATE()
ORDER BY a.scheduled_start;

-- =====================================================
-- DEMO WORKFLOW: How to Use These Queries
-- =====================================================

/*
📋 STEP-BY-STEP DEMONSTRATION WORKFLOW:

1️⃣ BEFORE STARTING:
   - Run Query #8 (row counts) - Save the results

2️⃣ LOGIN DEMO:
   - Open app and login as patient
   - Run Query #1 immediately
   - ✅ You'll see the new login entry appear!

3️⃣ BOOK APPOINTMENT DEMO:
   - Run Query #2 to see current appointments
   - Book an appointment in the app
   - Run Query #2 again immediately
   - ✅ New appointment appears at the top!
   - Also run Query #6 to see audit log entry

4️⃣ COMPLETE APPOINTMENT DEMO:
   - Login as doctor
   - Mark an appointment as complete
   - Run Query #3 immediately
   - ✅ You'll see the status changed to COMPLETED!

5️⃣ CREATE PRESCRIPTION DEMO:
   - Create a prescription with medications
   - Run Query #4 immediately
   - ✅ New prescription with medication count appears!

6️⃣ FINAL COMPARISON:
   - Run Query #8 again (row counts)
   - Compare with step 1 results
   - ✅ Show instructor: "See? Users +0, Appointments +1, Prescriptions +1, Audit_logs +4"

💡 PRO TIP: Keep MySQL Workbench open next to your browser
   - Left screen: Running app
   - Right screen: MySQL Workbench with queries
   - F5 to refresh query results instantly!
*/

-- =====================================================
-- CONTINUOUS MONITORING QUERY (Keep Running)
-- =====================================================

-- This shows real-time activity as it happens
-- Run this and leave it open, then refresh (F5) after each operation

SELECT 
    DATE_FORMAT(created_at, '%H:%i:%s') AS time,
    action,
    resource,
    SUBSTRING(details, 1, 50) AS details_preview,
    'Just happened!' AS status
FROM audit_logs
WHERE created_at > DATE_SUB(NOW(), INTERVAL 1 MINUTE)
ORDER BY created_at DESC;

-- =====================================================
-- SPECIFIC OPERATION TRACKING
-- =====================================================

-- TRACK PATIENT REGISTRATION
-- Run BEFORE registering new patient
SELECT COUNT(*) AS patient_count FROM patients;

-- Run AFTER registering - count increases by 1
SELECT COUNT(*) AS patient_count FROM patients;

-- See the new patient
SELECT * FROM patients ORDER BY created_at DESC LIMIT 1;

-- TRACK APPOINTMENT BOOKING
-- Run BEFORE booking
SELECT COUNT(*) AS appointment_count FROM appointments;

-- Run AFTER booking - count increases by 1
SELECT COUNT(*) AS appointment_count FROM appointments;

-- See the new appointment
SELECT * FROM appointments ORDER BY created_at DESC LIMIT 1;

-- =====================================================
-- AUTO-REFRESH SIMULATION
-- =====================================================

-- To simulate auto-refresh in MySQL Workbench:
-- 1. Run any query above
-- 2. Perform action in the app
-- 3. Press F5 or click Execute (⚡) button again
-- 4. Watch the new data appear!

-- Recommended: Create multiple tabs in MySQL Workbench
-- Tab 1: Query #1 (Logins)
-- Tab 2: Query #2 (Appointments)
-- Tab 3: Query #4 (Prescriptions)
-- Tab 4: Query #6 (All Activity)
-- Tab 5: Query #8 (Row Counts)

-- Switch between tabs and refresh as you demo!

-- =====================================================
-- END OF REAL-TIME MONITORING QUERIES
-- Total Queries: 10+ monitoring queries
-- Purpose: Demonstrate live data changes to instructor
-- Usage: Copy-paste into MySQL Workbench and refresh!
-- =====================================================
