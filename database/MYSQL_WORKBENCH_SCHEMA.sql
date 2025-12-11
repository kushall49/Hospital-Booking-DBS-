-- =====================================================
-- HOSPITAL MANAGEMENT SYSTEM - DATABASE SCHEMA
-- Optimized for MySQL Workbench Display
-- Database: hospital_db
-- MySQL Version: 8.0+
-- Character Set: utf8mb4
-- Collation: utf8mb4_unicode_ci
-- =====================================================

-- =====================================================
-- DATABASE CREATION
-- =====================================================

DROP DATABASE IF EXISTS hospital_db;

CREATE DATABASE hospital_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE hospital_db;

-- =====================================================
-- TABLE 1: users
-- Purpose: Central authentication and user management
-- Description: Stores login credentials and role-based access control
-- =====================================================

CREATE TABLE users (
  -- Primary Key
  id                  VARCHAR(36)       NOT NULL            COMMENT 'Unique user identifier (UUID)',
  
  -- Authentication Fields
  email               VARCHAR(191)      NOT NULL            COMMENT 'User email address (login username)',
  password            VARCHAR(255)      NOT NULL            COMMENT 'Bcrypt hashed password',
  role                ENUM('ADMIN', 'DOCTOR', 'PATIENT', 'RECEPTIONIST') 
                                        NOT NULL            COMMENT 'User role for access control',
  
  -- Status & Audit
  active              BOOLEAN           NOT NULL DEFAULT 1  COMMENT 'Account status (1=active, 0=disabled)',
  created_at          DATETIME(3)       NOT NULL DEFAULT CURRENT_TIMESTAMP(3) 
                                                            COMMENT 'Record creation timestamp',
  updated_at          DATETIME(3)       NOT NULL DEFAULT CURRENT_TIMESTAMP(3) 
                                        ON UPDATE CURRENT_TIMESTAMP(3) 
                                                            COMMENT 'Last update timestamp',
  
  -- Constraints
  PRIMARY KEY (id),
  UNIQUE KEY uk_users_email (email),
  KEY idx_users_role (role),
  KEY idx_users_active (active),
  KEY idx_users_created_at (created_at)
  
) ENGINE=InnoDB 
  DEFAULT CHARSET=utf8mb4 
  COLLATE=utf8mb4_unicode_ci
  COMMENT='User authentication and authorization table';


-- =====================================================
-- TABLE 2: patients
-- Purpose: Patient demographic and medical information
-- Description: Stores comprehensive patient profile data
-- =====================================================

CREATE TABLE patients (
  -- Primary Key
  id                  VARCHAR(36)       NOT NULL            COMMENT 'Unique patient identifier (UUID)',
  
  -- Foreign Key
  user_id             VARCHAR(36)       NOT NULL            COMMENT 'Reference to users table',
  
  -- Personal Information
  first_name          VARCHAR(100)      NOT NULL            COMMENT 'Patient first name',
  last_name           VARCHAR(100)      NOT NULL            COMMENT 'Patient last name',
  dob                 DATE              NOT NULL            COMMENT 'Date of birth',
  gender              ENUM('MALE', 'FEMALE', 'OTHER') 
                                        NOT NULL            COMMENT 'Patient gender',
  
  -- Medical Information
  blood_group         ENUM('A_POSITIVE', 'A_NEGATIVE', 
                           'B_POSITIVE', 'B_NEGATIVE',
                           'AB_POSITIVE', 'AB_NEGATIVE',
                           'O_POSITIVE', 'O_NEGATIVE') 
                                        NOT NULL            COMMENT 'Blood type',
  
  -- Contact Information
  phone               VARCHAR(20)       NOT NULL            COMMENT 'Primary contact number',
  address             VARCHAR(500)      NULL                COMMENT 'Residential address',
  
  -- Emergency Contact (JSON Format)
  emergency_contact   JSON              NOT NULL            COMMENT 'Emergency contact details: {name, phone, relation, address}',
  
  -- Audit Fields
  created_at          DATETIME(3)       NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at          DATETIME(3)       NOT NULL DEFAULT CURRENT_TIMESTAMP(3) 
                                        ON UPDATE CURRENT_TIMESTAMP(3),
  
  -- Constraints
  PRIMARY KEY (id),
  UNIQUE KEY uk_patients_user_id (user_id),
  KEY idx_patients_last_name (last_name),
  KEY idx_patients_blood_group (blood_group),
  KEY idx_patients_dob (dob),
  
  -- Foreign Key Constraint
  CONSTRAINT fk_patients_user 
    FOREIGN KEY (user_id) 
    REFERENCES users(id) 
    ON DELETE CASCADE 
    ON UPDATE CASCADE
    
) ENGINE=InnoDB 
  DEFAULT CHARSET=utf8mb4 
  COLLATE=utf8mb4_unicode_ci
  COMMENT='Patient demographic and medical records';


-- =====================================================
-- TABLE 3: doctors
-- Purpose: Doctor profiles and credentials
-- Description: Stores doctor professional information and availability
-- =====================================================

CREATE TABLE doctors (
  -- Primary Key
  id                  VARCHAR(36)       NOT NULL            COMMENT 'Unique doctor identifier (UUID)',
  
  -- Foreign Key
  user_id             VARCHAR(36)       NOT NULL            COMMENT 'Reference to users table',
  
  -- Personal Information
  first_name          VARCHAR(100)      NOT NULL            COMMENT 'Doctor first name',
  last_name           VARCHAR(100)      NOT NULL            COMMENT 'Doctor last name',
  
  -- Professional Information
  specialization      VARCHAR(100)      NOT NULL            COMMENT 'Medical specialization (e.g., Cardiology, Pediatrics)',
  license_number      VARCHAR(50)       NOT NULL            COMMENT 'Medical license number',
  
  -- Contact Information
  phone               VARCHAR(20)       NOT NULL            COMMENT 'Contact number',
  bio                 TEXT              NULL                COMMENT 'Professional biography',
  
  -- Availability Schedule (JSON Format)
  availability        JSON              NOT NULL            COMMENT 'Weekly schedule: {day: [{start, end}]}',
  
  -- Audit Fields
  created_at          DATETIME(3)       NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at          DATETIME(3)       NOT NULL DEFAULT CURRENT_TIMESTAMP(3) 
                                        ON UPDATE CURRENT_TIMESTAMP(3),
  
  -- Constraints
  PRIMARY KEY (id),
  UNIQUE KEY uk_doctors_user_id (user_id),
  UNIQUE KEY uk_doctors_license (license_number),
  KEY idx_doctors_specialization (specialization),
  KEY idx_doctors_last_name (last_name),
  
  -- Foreign Key Constraint
  CONSTRAINT fk_doctors_user 
    FOREIGN KEY (user_id) 
    REFERENCES users(id) 
    ON DELETE CASCADE 
    ON UPDATE CASCADE
    
) ENGINE=InnoDB 
  DEFAULT CHARSET=utf8mb4 
  COLLATE=utf8mb4_unicode_ci
  COMMENT='Doctor profiles and credentials';


-- =====================================================
-- TABLE 4: receptionists
-- Purpose: Front desk staff profiles
-- Description: Stores receptionist information
-- =====================================================

CREATE TABLE receptionists (
  -- Primary Key
  id                  VARCHAR(36)       NOT NULL            COMMENT 'Unique receptionist identifier (UUID)',
  
  -- Foreign Key
  user_id             VARCHAR(36)       NOT NULL            COMMENT 'Reference to users table',
  
  -- Personal Information
  first_name          VARCHAR(100)      NOT NULL            COMMENT 'Receptionist first name',
  last_name           VARCHAR(100)      NOT NULL            COMMENT 'Receptionist last name',
  
  -- Contact Information
  phone               VARCHAR(20)       NOT NULL            COMMENT 'Contact number',
  
  -- Audit Fields
  created_at          DATETIME(3)       NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at          DATETIME(3)       NOT NULL DEFAULT CURRENT_TIMESTAMP(3) 
                                        ON UPDATE CURRENT_TIMESTAMP(3),
  
  -- Constraints
  PRIMARY KEY (id),
  UNIQUE KEY uk_receptionists_user_id (user_id),
  KEY idx_receptionists_last_name (last_name),
  
  -- Foreign Key Constraint
  CONSTRAINT fk_receptionists_user 
    FOREIGN KEY (user_id) 
    REFERENCES users(id) 
    ON DELETE CASCADE 
    ON UPDATE CASCADE
    
) ENGINE=InnoDB 
  DEFAULT CHARSET=utf8mb4 
  COLLATE=utf8mb4_unicode_ci
  COMMENT='Receptionist staff profiles';


-- =====================================================
-- TABLE 5: appointments
-- Purpose: Appointment scheduling system
-- Description: Manages patient-doctor appointments
-- =====================================================

CREATE TABLE appointments (
  -- Primary Key
  id                  VARCHAR(36)       NOT NULL            COMMENT 'Unique appointment identifier (UUID)',
  
  -- Foreign Keys
  patient_id          VARCHAR(36)       NOT NULL            COMMENT 'Reference to patients table',
  doctor_id           VARCHAR(36)       NOT NULL            COMMENT 'Reference to doctors table',
  created_by          VARCHAR(36)       NOT NULL            COMMENT 'User who created the appointment',
  
  -- Appointment Schedule
  scheduled_start     DATETIME(3)       NOT NULL            COMMENT 'Appointment start time',
  scheduled_end       DATETIME(3)       NOT NULL            COMMENT 'Appointment end time',
  
  -- Appointment Details
  status              ENUM('SCHEDULED', 'COMPLETED', 'CANCELLED', 'NO_SHOW') 
                                        NOT NULL DEFAULT 'SCHEDULED' 
                                                            COMMENT 'Current appointment status',
  reason              TEXT              NULL                COMMENT 'Chief complaint / Reason for visit',
  notes               TEXT              NULL                COMMENT 'Doctor notes after appointment',
  
  -- Audit Fields
  created_at          DATETIME(3)       NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at          DATETIME(3)       NOT NULL DEFAULT CURRENT_TIMESTAMP(3) 
                                        ON UPDATE CURRENT_TIMESTAMP(3),
  
  -- Constraints
  PRIMARY KEY (id),
  KEY idx_appointments_patient (patient_id),
  KEY idx_appointments_doctor (doctor_id),
  KEY idx_appointments_schedule (doctor_id, scheduled_start),
  KEY idx_appointments_status (status),
  KEY idx_appointments_date (scheduled_start),
  KEY idx_appointments_creator (created_by),
  
  -- Foreign Key Constraints
  CONSTRAINT fk_appointments_patient 
    FOREIGN KEY (patient_id) 
    REFERENCES patients(id) 
    ON DELETE CASCADE 
    ON UPDATE CASCADE,
    
  CONSTRAINT fk_appointments_doctor 
    FOREIGN KEY (doctor_id) 
    REFERENCES doctors(id) 
    ON DELETE CASCADE 
    ON UPDATE CASCADE,
    
  CONSTRAINT fk_appointments_creator 
    FOREIGN KEY (created_by) 
    REFERENCES users(id) 
    ON DELETE RESTRICT 
    ON UPDATE CASCADE,
  
  -- Business Rules
  CONSTRAINT chk_appointments_time 
    CHECK (scheduled_end > scheduled_start)
    
) ENGINE=InnoDB 
  DEFAULT CHARSET=utf8mb4 
  COLLATE=utf8mb4_unicode_ci
  COMMENT='Patient-doctor appointment scheduling';


-- =====================================================
-- TABLE 6: prescriptions
-- Purpose: Electronic prescription records
-- Description: Stores prescription information (Doctor access only)
-- =====================================================

CREATE TABLE prescriptions (
  -- Primary Key
  id                  VARCHAR(36)       NOT NULL            COMMENT 'Unique prescription identifier (UUID)',
  
  -- Foreign Keys
  appointment_id      VARCHAR(36)       NOT NULL            COMMENT 'Reference to appointments table',
  patient_id          VARCHAR(36)       NOT NULL            COMMENT 'Reference to patients table',
  doctor_id           VARCHAR(36)       NOT NULL            COMMENT 'Reference to doctors table',
  
  -- Prescription Details
  issued_at           DATETIME(3)       NOT NULL DEFAULT CURRENT_TIMESTAMP(3) 
                                                            COMMENT 'Prescription issue date',
  notes               TEXT              NULL                COMMENT 'Doctor instructions and notes',
  
  -- Audit Fields
  created_at          DATETIME(3)       NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at          DATETIME(3)       NOT NULL DEFAULT CURRENT_TIMESTAMP(3) 
                                        ON UPDATE CURRENT_TIMESTAMP(3),
  
  -- Constraints
  PRIMARY KEY (id),
  KEY idx_prescriptions_appointment (appointment_id),
  KEY idx_prescriptions_patient (patient_id),
  KEY idx_prescriptions_doctor (doctor_id),
  KEY idx_prescriptions_issued (issued_at),
  
  -- Foreign Key Constraints
  CONSTRAINT fk_prescriptions_appointment 
    FOREIGN KEY (appointment_id) 
    REFERENCES appointments(id) 
    ON DELETE CASCADE 
    ON UPDATE CASCADE,
    
  CONSTRAINT fk_prescriptions_patient 
    FOREIGN KEY (patient_id) 
    REFERENCES patients(id) 
    ON DELETE CASCADE 
    ON UPDATE CASCADE,
    
  CONSTRAINT fk_prescriptions_doctor 
    FOREIGN KEY (doctor_id) 
    REFERENCES doctors(id) 
    ON DELETE CASCADE 
    ON UPDATE CASCADE
    
) ENGINE=InnoDB 
  DEFAULT CHARSET=utf8mb4 
  COLLATE=utf8mb4_unicode_ci
  COMMENT='Electronic prescription records (Doctor-only access)';


-- =====================================================
-- TABLE 7: prescription_items
-- Purpose: Individual medications in prescriptions
-- Description: Stores detailed medication information
-- =====================================================

CREATE TABLE prescription_items (
  -- Primary Key
  id                  VARCHAR(36)       NOT NULL            COMMENT 'Unique item identifier (UUID)',
  
  -- Foreign Key
  prescription_id     VARCHAR(36)       NOT NULL            COMMENT 'Reference to prescriptions table',
  
  -- Medication Details
  medicine_name       VARCHAR(200)      NOT NULL            COMMENT 'Name of medication',
  dosage              VARCHAR(100)      NOT NULL            COMMENT 'Dosage amount (e.g., 500mg, 10ml)',
  frequency           VARCHAR(100)      NOT NULL            COMMENT 'Frequency (e.g., Three times daily)',
  duration_days       INT               NOT NULL            COMMENT 'Treatment duration in days',
  
  -- Constraints
  PRIMARY KEY (id),
  KEY idx_prescription_items_prescription (prescription_id),
  KEY idx_prescription_items_medicine (medicine_name),
  
  -- Foreign Key Constraint
  CONSTRAINT fk_prescription_items_prescription 
    FOREIGN KEY (prescription_id) 
    REFERENCES prescriptions(id) 
    ON DELETE CASCADE 
    ON UPDATE CASCADE,
  
  -- Business Rules
  CONSTRAINT chk_prescription_items_duration 
    CHECK (duration_days > 0 AND duration_days <= 365)
    
) ENGINE=InnoDB 
  DEFAULT CHARSET=utf8mb4 
  COLLATE=utf8mb4_unicode_ci
  COMMENT='Prescription medication line items';


-- =====================================================
-- TABLE 8: audit_logs
-- Purpose: Security and compliance audit trail
-- Description: Tracks all system activities for HIPAA compliance
-- =====================================================

CREATE TABLE audit_logs (
  -- Primary Key
  id                  VARCHAR(36)       NOT NULL            COMMENT 'Unique log identifier (UUID)',
  
  -- Foreign Key
  user_id             VARCHAR(36)       NOT NULL            COMMENT 'User who performed the action',
  
  -- Action Details
  action              VARCHAR(100)      NOT NULL            COMMENT 'Action type (e.g., LOGIN, CREATE_PATIENT)',
  resource            VARCHAR(100)      NOT NULL            COMMENT 'Affected resource (e.g., users, appointments)',
  details             JSON              NULL                COMMENT 'Additional action context and metadata',
  
  -- Request Metadata
  ip_address          VARCHAR(45)       NULL                COMMENT 'Client IP address (IPv4 or IPv6)',
  user_agent          VARCHAR(500)      NULL                COMMENT 'Browser/client user agent string',
  
  -- Timestamp
  created_at          DATETIME(3)       NOT NULL DEFAULT CURRENT_TIMESTAMP(3) 
                                                            COMMENT 'When action occurred',
  
  -- Constraints
  PRIMARY KEY (id),
  KEY idx_audit_logs_user (user_id),
  KEY idx_audit_logs_created (created_at),
  KEY idx_audit_logs_action (action),
  KEY idx_audit_logs_resource (resource),
  KEY idx_audit_logs_composite (user_id, action, created_at),
  
  -- Foreign Key Constraint
  CONSTRAINT fk_audit_logs_user 
    FOREIGN KEY (user_id) 
    REFERENCES users(id) 
    ON DELETE CASCADE 
    ON UPDATE CASCADE
    
) ENGINE=InnoDB 
  DEFAULT CHARSET=utf8mb4 
  COLLATE=utf8mb4_unicode_ci
  COMMENT='System audit trail for security and HIPAA compliance';


-- =====================================================
-- DATABASE VIEWS
-- Purpose: Simplified queries for common operations
-- =====================================================

-- View 1: Active Appointments with Full Details
CREATE OR REPLACE VIEW vw_active_appointments AS
SELECT 
  a.id AS appointment_id,
  a.scheduled_start,
  a.scheduled_end,
  a.status,
  a.reason,
  CONCAT(p.first_name, ' ', p.last_name) AS patient_name,
  p.phone AS patient_phone,
  p.blood_group AS patient_blood_group,
  CONCAT('Dr. ', d.first_name, ' ', d.last_name) AS doctor_name,
  d.specialization AS doctor_specialization,
  d.phone AS doctor_phone,
  a.created_at
FROM appointments a
INNER JOIN patients p ON a.patient_id = p.id
INNER JOIN doctors d ON a.doctor_id = d.id
WHERE a.status = 'SCHEDULED'
  AND a.scheduled_start >= CURDATE()
ORDER BY a.scheduled_start;


-- View 2: Patient Complete Profile
CREATE OR REPLACE VIEW vw_patient_profiles AS
SELECT 
  p.id AS patient_id,
  u.email,
  u.active AS account_active,
  CONCAT(p.first_name, ' ', p.last_name) AS full_name,
  p.first_name,
  p.last_name,
  p.dob,
  TIMESTAMPDIFF(YEAR, p.dob, CURDATE()) AS age,
  p.gender,
  p.blood_group,
  p.phone,
  p.address,
  p.emergency_contact,
  p.created_at AS registered_date,
  p.updated_at AS last_updated
FROM patients p
INNER JOIN users u ON p.user_id = u.id
ORDER BY p.last_name, p.first_name;


-- View 3: Doctor Complete Profile
CREATE OR REPLACE VIEW vw_doctor_profiles AS
SELECT 
  d.id AS doctor_id,
  u.email,
  u.active AS account_active,
  CONCAT('Dr. ', d.first_name, ' ', d.last_name) AS full_name,
  d.first_name,
  d.last_name,
  d.specialization,
  d.license_number,
  d.phone,
  d.bio,
  d.availability,
  d.created_at AS registered_date,
  d.updated_at AS last_updated
FROM doctors d
INNER JOIN users u ON d.user_id = u.id
ORDER BY d.specialization, d.last_name;


-- View 4: Appointment Summary by Doctor
CREATE OR REPLACE VIEW vw_doctor_appointment_stats AS
SELECT 
  d.id AS doctor_id,
  CONCAT('Dr. ', d.first_name, ' ', d.last_name) AS doctor_name,
  d.specialization,
  COUNT(CASE WHEN a.status = 'SCHEDULED' THEN 1 END) AS scheduled_count,
  COUNT(CASE WHEN a.status = 'COMPLETED' THEN 1 END) AS completed_count,
  COUNT(CASE WHEN a.status = 'CANCELLED' THEN 1 END) AS cancelled_count,
  COUNT(CASE WHEN a.status = 'NO_SHOW' THEN 1 END) AS no_show_count,
  COUNT(a.id) AS total_appointments
FROM doctors d
LEFT JOIN appointments a ON d.id = a.doctor_id
GROUP BY d.id, d.first_name, d.last_name, d.specialization
ORDER BY total_appointments DESC;


-- View 5: Recent Audit Activity
CREATE OR REPLACE VIEW vw_recent_audit_activity AS
SELECT 
  al.id AS log_id,
  CONCAT(
    COALESCE(CONCAT(p.first_name, ' ', p.last_name), 
    COALESCE(CONCAT('Dr. ', d.first_name, ' ', d.last_name),
    COALESCE(CONCAT(r.first_name, ' ', r.last_name), u.email)))
  ) AS user_name,
  u.role,
  al.action,
  al.resource,
  al.ip_address,
  al.created_at AS activity_time
FROM audit_logs al
INNER JOIN users u ON al.user_id = u.id
LEFT JOIN patients p ON u.id = p.user_id
LEFT JOIN doctors d ON u.id = d.user_id
LEFT JOIN receptionists r ON u.id = r.user_id
ORDER BY al.created_at DESC
LIMIT 100;


-- =====================================================
-- STORED PROCEDURES
-- =====================================================

-- Procedure 1: Get Doctor's Daily Schedule
DELIMITER //
CREATE PROCEDURE sp_get_doctor_schedule(
  IN p_doctor_id VARCHAR(36),
  IN p_date DATE
)
BEGIN
  SELECT 
    a.id,
    a.scheduled_start,
    a.scheduled_end,
    a.status,
    a.reason,
    CONCAT(p.first_name, ' ', p.last_name) AS patient_name,
    p.phone AS patient_phone,
    p.blood_group
  FROM appointments a
  INNER JOIN patients p ON a.patient_id = p.id
  WHERE a.doctor_id = p_doctor_id
    AND DATE(a.scheduled_start) = p_date
  ORDER BY a.scheduled_start;
END //
DELIMITER ;


-- Procedure 2: Get Patient's Appointment History
DELIMITER //
CREATE PROCEDURE sp_get_patient_history(
  IN p_patient_id VARCHAR(36)
)
BEGIN
  SELECT 
    a.id,
    a.scheduled_start,
    a.scheduled_end,
    a.status,
    a.reason,
    a.notes,
    CONCAT('Dr. ', d.first_name, ' ', d.last_name) AS doctor_name,
    d.specialization,
    a.created_at
  FROM appointments a
  INNER JOIN doctors d ON a.doctor_id = d.id
  WHERE a.patient_id = p_patient_id
  ORDER BY a.scheduled_start DESC;
END //
DELIMITER ;


-- =====================================================
-- SAMPLE DATA FOR TESTING
-- =====================================================

-- Insert Sample Admin User
INSERT INTO users (id, email, password, role, active, created_at, updated_at) VALUES
('admin-uuid-0001', 'admin@hospital.com', '$2b$10$hashed_password_here', 'ADMIN', 1, NOW(3), NOW(3));

-- Insert Sample Doctor Users
INSERT INTO users (id, email, password, role, active, created_at, updated_at) VALUES
('doctor-uuid-0001', 'dr.smith@hospital.com', '$2b$10$hashed_password_here', 'DOCTOR', 1, NOW(3), NOW(3)),
('doctor-uuid-0002', 'dr.wilson@hospital.com', '$2b$10$hashed_password_here', 'DOCTOR', 1, NOW(3), NOW(3));

-- Insert Sample Doctor Profiles
INSERT INTO doctors (id, user_id, first_name, last_name, specialization, license_number, phone, bio, availability, created_at, updated_at) VALUES
('doctor-profile-0001', 'doctor-uuid-0001', 'John', 'Smith', 'Cardiology', 'MD-12345', '+1-555-0101', 
 'Board-certified cardiologist with 15 years of experience', 
 '{"monday":[{"start":"09:00","end":"17:00"}],"tuesday":[{"start":"09:00","end":"17:00"}],"wednesday":[{"start":"09:00","end":"17:00"}],"thursday":[{"start":"09:00","end":"17:00"}],"friday":[{"start":"09:00","end":"14:00"}]}',
 NOW(3), NOW(3)),
('doctor-profile-0002', 'doctor-uuid-0002', 'Emily', 'Wilson', 'Pediatrics', 'MD-67890', '+1-555-0102',
 'Pediatric specialist focused on child health and development',
 '{"monday":[{"start":"10:00","end":"18:00"}],"tuesday":[{"start":"10:00","end":"18:00"}],"wednesday":[{"start":"10:00","end":"18:00"}],"thursday":[{"start":"10:00","end":"18:00"}],"friday":[{"start":"10:00","end":"15:00"}]}',
 NOW(3), NOW(3));

-- Insert Sample Patient Users
INSERT INTO users (id, email, password, role, active, created_at, updated_at) VALUES
('patient-uuid-0001', 'patient1@email.com', '$2b$10$hashed_password_here', 'PATIENT', 1, NOW(3), NOW(3)),
('patient-uuid-0002', 'patient2@email.com', '$2b$10$hashed_password_here', 'PATIENT', 1, NOW(3), NOW(3));

-- Insert Sample Patient Profiles
INSERT INTO patients (id, user_id, first_name, last_name, dob, gender, blood_group, phone, address, emergency_contact, created_at, updated_at) VALUES
('patient-profile-0001', 'patient-uuid-0001', 'Alice', 'Anderson', '1985-03-15', 'FEMALE', 'A_POSITIVE', '+1-555-0201',
 '123 Oak Street, Springfield, IL 62701',
 '{"name":"Bob Anderson","phone":"+1-555-0202","relation":"Spouse","address":"123 Oak Street, Springfield, IL 62701"}',
 NOW(3), NOW(3)),
('patient-profile-0002', 'patient-uuid-0002', 'Robert', 'Davis', '1990-07-22', 'MALE', 'O_POSITIVE', '+1-555-0203',
 '456 Maple Avenue, Springfield, IL 62702',
 '{"name":"Sarah Davis","phone":"+1-555-0204","relation":"Sister","address":"789 Pine Road, Springfield, IL 62703"}',
 NOW(3), NOW(3));

-- Insert Sample Receptionist User
INSERT INTO users (id, email, password, role, active, created_at, updated_at) VALUES
('receptionist-uuid-0001', 'receptionist@hospital.com', '$2b$10$hashed_password_here', 'RECEPTIONIST', 1, NOW(3), NOW(3));

-- Insert Sample Receptionist Profile
INSERT INTO receptionists (id, user_id, first_name, last_name, phone, created_at, updated_at) VALUES
('receptionist-profile-0001', 'receptionist-uuid-0001', 'Linda', 'Martinez', '+1-555-0301', NOW(3), NOW(3));


-- =====================================================
-- DATABASE STATISTICS AND METADATA
-- =====================================================

-- Show all tables with row counts
SELECT 
  TABLE_NAME AS 'Table',
  TABLE_ROWS AS 'Approximate Rows',
  ROUND((DATA_LENGTH + INDEX_LENGTH) / 1024 / 1024, 2) AS 'Size (MB)',
  TABLE_COMMENT AS 'Description'
FROM information_schema.TABLES
WHERE TABLE_SCHEMA = 'hospital_db'
ORDER BY TABLE_NAME;

-- Show all foreign key relationships
SELECT 
  CONSTRAINT_NAME AS 'Constraint',
  TABLE_NAME AS 'From Table',
  COLUMN_NAME AS 'From Column',
  REFERENCED_TABLE_NAME AS 'To Table',
  REFERENCED_COLUMN_NAME AS 'To Column'
FROM information_schema.KEY_COLUMN_USAGE
WHERE TABLE_SCHEMA = 'hospital_db'
  AND REFERENCED_TABLE_NAME IS NOT NULL
ORDER BY TABLE_NAME, CONSTRAINT_NAME;

-- =====================================================
-- END OF SCHEMA
-- =====================================================
