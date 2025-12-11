# HOSPITAL MANAGEMENT SYSTEM - DATABASE STRUCTURE & FLOW

## 📊 DATABASE ARCHITECTURE

### Tables Overview
```
hospital_db/
├── users          (Authentication & User Management)
├── patients       (Patient Profiles)
├── doctors        (Doctor Profiles)
└── appointments   (Appointment Scheduling)
```

---

## 🗃️ TABLE STRUCTURES

### 1. USERS TABLE
**Purpose**: Stores authentication credentials and user roles

| Column      | Type         | Description                           |
|-------------|--------------|---------------------------------------|
| id          | VARCHAR(36)  | Primary Key (UUID)                   |
| email       | VARCHAR(255) | Unique email for login               |
| password    | VARCHAR(255) | Hashed password (bcrypt)             |
| role        | ENUM         | 'ADMIN', 'PATIENT', 'DOCTOR'         |
| active      | BOOLEAN      | Account status (true/false)          |
| created_at  | DATETIME     | Account creation timestamp           |
| updated_at  | DATETIME     | Last update timestamp                |

**Indexes**: 
- PRIMARY KEY (id)
- UNIQUE (email)

---

### 2. PATIENTS TABLE
**Purpose**: Stores patient personal and medical information

| Column            | Type         | Description                           |
|-------------------|--------------|---------------------------------------|
| id                | VARCHAR(36)  | Primary Key (UUID)                   |
| user_id           | VARCHAR(36)  | Foreign Key → users.id               |
| first_name        | VARCHAR(100) | Patient's first name                 |
| last_name         | VARCHAR(100) | Patient's last name                  |
| dob               | DATE         | Date of birth                        |
| gender            | ENUM         | 'MALE', 'FEMALE', 'OTHER'            |
| blood_group       | ENUM         | Blood type (A+, B+, O+, etc.)        |
| phone             | VARCHAR(20)  | Contact number                       |
| address           | TEXT         | Residential address                  |
| emergency_contact | JSON         | Emergency contact details            |
| created_at        | DATETIME     | Record creation timestamp            |
| updated_at        | DATETIME     | Last update timestamp                |

**Relationships**:
- FOREIGN KEY (user_id) REFERENCES users(id)

**Emergency Contact JSON Structure**:
```json
{
  "name": "Contact Name",
  "phone": "1234567890",
  "relationship": "Spouse/Parent/Sibling"
}
```

---

### 3. DOCTORS TABLE
**Purpose**: Stores doctor professional information

| Column          | Type         | Description                           |
|-----------------|--------------|---------------------------------------|
| id              | VARCHAR(36)  | Primary Key (UUID)                   |
| user_id         | VARCHAR(36)  | Foreign Key → users.id               |
| first_name      | VARCHAR(100) | Doctor's first name                  |
| last_name       | VARCHAR(100) | Doctor's last name                   |
| specialization  | VARCHAR(100) | Medical specialization               |
| license_number  | VARCHAR(50)  | Medical license ID                   |
| phone           | VARCHAR(20)  | Contact number                       |
| bio             | TEXT         | Professional biography               |
| availability    | JSON         | Weekly schedule                      |
| created_at      | DATETIME     | Record creation timestamp            |
| updated_at      | DATETIME     | Last update timestamp                |

**Relationships**:
- FOREIGN KEY (user_id) REFERENCES users(id)

**Availability JSON Structure**:
```json
{
  "monday": [{"start": "09:00", "end": "17:00"}],
  "tuesday": [{"start": "09:00", "end": "17:00"}],
  "wednesday": [{"start": "09:00", "end": "17:00"}],
  "thursday": [{"start": "09:00", "end": "17:00"}],
  "friday": [{"start": "09:00", "end": "17:00"}]
}
```

---

### 4. APPOINTMENTS TABLE
**Purpose**: Manages appointment bookings and tracking

| Column          | Type         | Description                           |
|-----------------|--------------|---------------------------------------|
| id              | VARCHAR(36)  | Primary Key (UUID)                   |
| patient_id      | VARCHAR(36)  | Foreign Key → patients.id            |
| doctor_id       | VARCHAR(36)  | Foreign Key → doctors.id             |
| scheduled_start | DATETIME     | Appointment start time               |
| scheduled_end   | DATETIME     | Appointment end time                 |
| status          | ENUM         | 'SCHEDULED','COMPLETED','CANCELLED','NO_SHOW' |
| reason          | TEXT         | Appointment reason/symptoms          |
| notes           | TEXT         | Doctor's notes (nullable)            |
| created_by      | VARCHAR(36)  | User who created appointment         |
| created_at      | DATETIME     | Booking timestamp                    |
| updated_at      | DATETIME     | Last update timestamp                |

**Relationships**:
- FOREIGN KEY (patient_id) REFERENCES patients(id)
- FOREIGN KEY (doctor_id) REFERENCES doctors(id)

**Status Flow**:
```
SCHEDULED → COMPLETED  (Doctor marks done)
SCHEDULED → CANCELLED  (Patient cancels)
SCHEDULED → NO_SHOW    (Patient doesn't show up)
```

---

## 🔄 DATA FLOW DIAGRAMS

### 1. USER SIGNUP FLOW

```
┌─────────────────┐
│  Frontend Form  │
│  (Patient/Doc)  │
└────────┬────────┘
         │
         ▼
┌─────────────────────────────────┐
│  Backend API: POST /auth/signup │
└────────┬────────────────────────┘
         │
         ▼
┌────────────────────────┐
│  1. Hash Password      │
│     (bcrypt)           │
└────────┬───────────────┘
         │
         ▼
┌────────────────────────┐
│  2. INSERT INTO users  │
│     - email            │
│     - password (hash)  │
│     - role             │
└────────┬───────────────┘
         │
         ▼
┌─────────────────────────────┐
│  3. INSERT INTO patients    │
│     OR doctors              │
│     - user_id (FK)          │
│     - personal details      │
└─────────┬───────────────────┘
          │
          ▼
    ┌─────────┐
    │ SUCCESS │
    └─────────┘
```

**SQL Executed**:
1. `INSERT INTO users (id, email, password, role, ...)`
2. `INSERT INTO patients (id, user_id, first_name, ...) OR INSERT INTO doctors (...)`

---

### 2. USER LOGIN FLOW

```
┌─────────────────┐
│  Frontend Form  │
│  email/password │
└────────┬────────┘
         │
         ▼
┌────────────────────────────────┐
│  Backend API: POST /auth/login │
└────────┬───────────────────────┘
         │
         ▼
┌───────────────────────────────┐
│  1. Query users table         │
│     WHERE email = ?           │
└────────┬──────────────────────┘
         │
         ▼
┌───────────────────────────────┐
│  2. Verify password           │
│     bcrypt.compare()          │
└────────┬──────────────────────┘
         │
         ▼
┌───────────────────────────────┐
│  3. Generate JWT token        │
│     - user_id, role           │
└────────┬──────────────────────┘
         │
         ▼
┌───────────────────────────────┐
│  4. Fetch user profile        │
│     - JOIN patients/doctors   │
└────────┬──────────────────────┘
         │
         ▼
    ┌─────────┐
    │ SUCCESS │
    │ + Token │
    └─────────┘
```

**SQL Executed**:
1. `SELECT * FROM users WHERE email = 'user@example.com'`
2. `SELECT u.*, p.* FROM users u LEFT JOIN patients p ON u.id = p.user_id WHERE u.id = ?`

---

### 3. APPOINTMENT BOOKING FLOW

```
┌─────────────────────┐
│  Patient Dashboard  │
│  "Book Appointment" │
└──────────┬──────────┘
           │
           ▼
┌───────────────────────────┐
│  1. GET /api/doctors      │
│     Fetch all doctors     │
└──────────┬────────────────┘
           │
           ▼
┌───────────────────────────┐
│  Patient selects:         │
│  - Doctor                 │
│  - Date/Time              │
│  - Reason                 │
└──────────┬────────────────┘
           │
           ▼
┌─────────────────────────────────┐
│  2. POST /api/appointments      │
│     Create appointment record   │
└──────────┬──────────────────────┘
           │
           ▼
┌───────────────────────────────┐
│  3. INSERT INTO appointments  │
│     - patient_id              │
│     - doctor_id               │
│     - scheduled_start/end     │
│     - status = 'SCHEDULED'    │
│     - reason                  │
└──────────┬────────────────────┘
           │
           ▼
    ┌──────────────┐
    │  Appointment │
    │    Booked    │
    └──────────────┘
```

**SQL Executed**:
```sql
-- Step 1: Get doctors
SELECT d.*, u.email FROM doctors d 
INNER JOIN users u ON d.user_id = u.id 
WHERE u.active = true;

-- Step 2: Create appointment
INSERT INTO appointments (
  id, patient_id, doctor_id, 
  scheduled_start, scheduled_end, 
  status, reason, created_by
) VALUES (UUID(), ?, ?, ?, ?, 'SCHEDULED', ?, ?);
```

---

### 4. VIEW APPOINTMENTS FLOW

```
┌──────────────────┐
│  User Dashboard  │
└────────┬─────────┘
         │
         ▼
    ┌────────────────────┐
    │   Check Role       │
    └─┬────────┬────────┬┘
      │        │        │
  PATIENT   DOCTOR    ADMIN
      │        │        │
      ▼        ▼        ▼
┌──────────┐ ┌──────────┐ ┌──────────┐
│ Filter   │ │ Filter   │ │ View     │
│ by       │ │ by       │ │ All      │
│ patient  │ │ doctor   │ │ Appts    │
└────┬─────┘ └────┬─────┘ └────┬─────┘
     │            │            │
     └────────────┴────────────┘
                  │
                  ▼
    ┌──────────────────────────┐
    │  Query appointments      │
    │  JOIN patients, doctors  │
    └──────────┬───────────────┘
               │
               ▼
         ┌──────────┐
         │  Display │
         │  Results │
         └──────────┘
```

**SQL Executed**:

**Patient View**:
```sql
SELECT a.*, d.first_name, d.last_name, d.specialization
FROM appointments a
INNER JOIN doctors d ON a.doctor_id = d.id
WHERE a.patient_id = 'current_patient_id'
ORDER BY a.scheduled_start DESC;
```

**Doctor View**:
```sql
SELECT a.*, p.first_name, p.last_name, p.phone
FROM appointments a
INNER JOIN patients p ON a.patient_id = p.id
WHERE a.doctor_id = 'current_doctor_id'
ORDER BY a.scheduled_start DESC;
```

**Admin View**:
```sql
SELECT a.*, 
       p.first_name as patient_name, 
       d.first_name as doctor_name
FROM appointments a
INNER JOIN patients p ON a.patient_id = p.id
INNER JOIN doctors d ON a.doctor_id = d.id
ORDER BY a.scheduled_start DESC;
```

---

### 5. MARK APPOINTMENT COMPLETED FLOW

```
┌─────────────────────┐
│  Doctor Dashboard   │
│  (View Appointment) │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────────┐
│  Click "Mark Complete"  │
└──────────┬──────────────┘
           │
           ▼
┌──────────────────────────────────┐
│  PATCH /api/appointments/:id     │
│  Body: { status: "COMPLETED" }   │
└──────────┬───────────────────────┘
           │
           ▼
┌───────────────────────────────┐
│  1. Verify doctor_id matches  │
│     (Authorization check)     │
└──────────┬────────────────────┘
           │
           ▼
┌───────────────────────────────┐
│  2. UPDATE appointments       │
│     SET status = 'COMPLETED'  │
│     WHERE id = ? AND          │
│     doctor_id = ?             │
└──────────┬────────────────────┘
           │
           ▼
    ┌──────────────┐
    │  Appointment │
    │  Completed   │
    └──────────────┘
```

**SQL Executed**:
```sql
UPDATE appointments 
SET status = 'COMPLETED', 
    notes = 'Optional doctor notes',
    updated_at = NOW()
WHERE id = 'appointment_id' 
  AND doctor_id = 'current_doctor_id';
```

---

### 6. CANCEL APPOINTMENT FLOW

```
┌─────────────────────┐
│  Patient Dashboard  │
│  (View Appointment) │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────────┐
│  Click "Cancel"         │
│  (Confirmation dialog)  │
└──────────┬──────────────┘
           │
           ▼
┌──────────────────────────────┐
│  DELETE /api/appointments/:id│
└──────────┬───────────────────┘
           │
           ▼
┌───────────────────────────────┐
│  1. Verify patient_id matches │
│     (Authorization check)     │
└──────────┬────────────────────┘
           │
           ▼
┌───────────────────────────────┐
│  2. UPDATE appointments       │
│     SET status = 'CANCELLED'  │
│     WHERE id = ? AND          │
│     patient_id = ?            │
└──────────┬────────────────────┘
           │
           ▼
    ┌──────────────┐
    │  Appointment │
    │  Cancelled   │
    └──────────────┘
```

**SQL Executed**:
```sql
UPDATE appointments 
SET status = 'CANCELLED',
    updated_at = NOW()
WHERE id = 'appointment_id' 
  AND patient_id = 'current_patient_id';
```

---

## 🔗 ENTITY RELATIONSHIP DIAGRAM

```
┌─────────────────────┐
│       USERS         │
│─────────────────────│
│ PK: id              │
│     email (UNIQUE)  │
│     password        │
│     role (ENUM)     │
│     active          │
└──────────┬──────────┘
           │
           │ ONE-TO-ONE
           ├─────────────────────────┐
           │                         │
           ▼                         ▼
┌──────────────────────┐  ┌──────────────────────┐
│      PATIENTS        │  │       DOCTORS        │
│──────────────────────│  │──────────────────────│
│ PK: id               │  │ PK: id               │
│ FK: user_id          │  │ FK: user_id          │
│     first_name       │  │     first_name       │
│     last_name        │  │     last_name        │
│     dob              │  │     specialization   │
│     gender           │  │     license_number   │
│     blood_group      │  │     phone            │
│     phone            │  │     bio              │
│     address          │  │     availability     │
│     emergency_contact│  └──────────┬───────────┘
└──────────┬───────────┘             │
           │                         │
           │ MANY                    │ MANY
           │                         │
           │        ┌────────────────┘
           │        │
           ▼        ▼
    ┌──────────────────────┐
    │    APPOINTMENTS      │
    │──────────────────────│
    │ PK: id               │
    │ FK: patient_id       │
    │ FK: doctor_id        │
    │     scheduled_start  │
    │     scheduled_end    │
    │     status (ENUM)    │
    │     reason           │
    │     notes            │
    │     created_by       │
    └──────────────────────┘
```

**Relationships**:
1. **users → patients**: ONE-TO-ONE (via user_id)
2. **users → doctors**: ONE-TO-ONE (via user_id)
3. **patients → appointments**: ONE-TO-MANY (via patient_id)
4. **doctors → appointments**: ONE-TO-MANY (via doctor_id)

---

## 📈 DASHBOARD STATISTICS QUERIES

### Total Counts
```sql
-- Patients count
SELECT COUNT(*) FROM patients;

-- Doctors count
SELECT COUNT(*) FROM doctors;

-- Total appointments
SELECT COUNT(*) FROM appointments;

-- Today's appointments
SELECT COUNT(*) FROM appointments 
WHERE DATE(scheduled_start) = CURDATE();
```

### Appointments by Status
```sql
SELECT 
    status,
    COUNT(*) as count
FROM appointments
GROUP BY status;
```

Result:
```
┌─────────────┬───────┐
│   status    │ count │
├─────────────┼───────┤
│ SCHEDULED   │   5   │
│ COMPLETED   │   1   │
│ CANCELLED   │   2   │
│ NO_SHOW     │   0   │
└─────────────┴───────┘
```

---

## 🔍 CURRENT DATABASE STATE

**Run these in MySQL Workbench**:

```sql
-- 1. All users with their roles
SELECT email, role, active, created_at FROM users;

-- 2. All patients with appointment counts
SELECT 
    CONCAT(p.first_name, ' ', p.last_name) as name,
    p.phone,
    p.blood_group,
    u.email,
    COUNT(a.id) as total_appointments
FROM patients p
INNER JOIN users u ON p.user_id = u.id
LEFT JOIN appointments a ON p.id = a.patient_id
GROUP BY p.id;

-- 3. All doctors with appointment counts
SELECT 
    CONCAT(d.first_name, ' ', d.last_name) as name,
    d.specialization,
    d.phone,
    u.email,
    COUNT(a.id) as total_appointments
FROM doctors d
INNER JOIN users u ON d.user_id = u.id
LEFT JOIN appointments a ON d.id = a.doctor_id
GROUP BY d.id;

-- 4. All appointments with complete details
SELECT 
    a.id,
    DATE_FORMAT(a.scheduled_start, '%Y-%m-%d %H:%i') as appointment_time,
    a.status,
    a.reason,
    CONCAT(p.first_name, ' ', p.last_name) as patient_name,
    CONCAT('Dr. ', d.first_name, ' ', d.last_name) as doctor_name,
    d.specialization
FROM appointments a
INNER JOIN patients p ON a.patient_id = p.id
INNER JOIN doctors d ON a.doctor_id = d.id
ORDER BY a.scheduled_start DESC;
```

---

## 📝 COMPLETE WORKFLOW EXAMPLE

### Scenario: New patient books appointment with doctor

```sql
-- Step 1: Patient signs up
INSERT INTO users VALUES (
    UUID(), 
    'john.doe@email.com', 
    '$2b$10$hashedpassword', 
    'PATIENT', 
    true, 
    NOW(), 
    NOW()
);

-- Step 2: Create patient profile
INSERT INTO patients VALUES (
    UUID(),
    (SELECT id FROM users WHERE email = 'john.doe@email.com'),
    'John', 'Doe', '1990-05-15', 'MALE', 'O_POSITIVE',
    '1234567890', '123 Main St',
    '{"name":"Jane Doe","phone":"0987654321","relationship":"Spouse"}',
    NOW(), NOW()
);

-- Step 3: Patient views available doctors
SELECT 
    d.id, 
    CONCAT('Dr. ', d.first_name, ' ', d.last_name) as doctor_name,
    d.specialization,
    d.availability
FROM doctors d
INNER JOIN users u ON d.user_id = u.id
WHERE u.active = true;

-- Step 4: Patient books appointment
INSERT INTO appointments VALUES (
    UUID(),
    (SELECT id FROM patients WHERE user_id = (SELECT id FROM users WHERE email = 'john.doe@email.com')),
    'b05c0b25-9d07-420a-b1a1-b418272106e5', -- Dr. Walter White's ID
    '2025-12-20 10:00:00',
    '2025-12-20 11:00:00',
    'SCHEDULED',
    'Regular checkup and consultation',
    NULL,
    (SELECT id FROM patients WHERE user_id = (SELECT id FROM users WHERE email = 'john.doe@email.com')),
    NOW(), NOW()
);

-- Step 5: View the booked appointment
SELECT 
    a.id,
    DATE_FORMAT(a.scheduled_start, '%W, %M %d, %Y at %H:%i') as appointment_time,
    a.status,
    a.reason,
    CONCAT(p.first_name, ' ', p.last_name) as patient_name,
    p.phone as patient_phone,
    CONCAT('Dr. ', d.first_name, ' ', d.last_name) as doctor_name,
    d.specialization
FROM appointments a
INNER JOIN patients p ON a.patient_id = p.id
INNER JOIN doctors d ON a.doctor_id = d.id
WHERE a.id = LAST_INSERT_ID();

-- Step 6: Doctor marks appointment as completed
UPDATE appointments 
SET status = 'COMPLETED',
    notes = 'Patient is healthy. Prescribed vitamins. Follow-up in 6 months.',
    updated_at = NOW()
WHERE id = 'appointment_id_from_step_5'
  AND doctor_id = 'b05c0b25-9d07-420a-b1a1-b418272106e5';
```

---

## 🎯 KEY POINTS FOR PRESENTATION

1. **4 Main Tables**: users, patients, doctors, appointments
2. **User Roles**: ADMIN, PATIENT, DOCTOR
3. **Appointment Statuses**: SCHEDULED, COMPLETED, CANCELLED, NO_SHOW
4. **Data Flow**: Signup → Login → Book → View → Complete/Cancel
5. **Security**: Passwords hashed, role-based access control, foreign key constraints
6. **Current Data**: 4 users, 1 patient, 2 doctors, 1 completed appointment

---

**Files Created**:
- `DATABASE_QUERIES.sql` - All SQL queries to run in MySQL Workbench
- This document - Complete structure and flow visualization
