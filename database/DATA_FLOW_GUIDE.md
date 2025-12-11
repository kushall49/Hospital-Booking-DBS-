# 🔄 DATA FLOW & UPDATE DEMONSTRATION GUIDE

## Purpose
This document shows **exactly where and how** data gets updated in the Hospital Management System when users perform actions in the application.

---

## 📍 TABLE OF CONTENTS
1. [User Login Flow](#1-user-login-flow)
2. [Patient Registration Flow](#2-patient-registration-flow)
3. [Book Appointment Flow](#3-book-appointment-flow)
4. [Complete Appointment Flow](#4-complete-appointment-flow)
5. [Create Prescription Flow](#5-create-prescription-flow)
6. [Cancel Appointment Flow](#6-cancel-appointment-flow)
7. [How to Verify Updates](#how-to-verify-updates)

---

## 1️⃣ USER LOGIN FLOW

### Frontend Action (What User Does)
**Location:** `frontend/src/pages/Login.tsx` (Line 25-45)

```typescript
const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  
  // User enters email and password, clicks "Login"
  const response = await api.post('/api/auth/login', {
    email: formData.email,      // Example: 'patient1@email.com'
    password: formData.password  // Example: 'patient123'
  });
  
  // Frontend receives JWT token
  authStore.login(response.data.token, response.data.user);
  navigate('/dashboard');
};
```

### Backend Processing (Where Update Happens)
**Location:** `backend/src/controllers/authController.ts` (Line 15-50)

```typescript
export const login = async (req: Request, res: Response) => {
  const { email, password } = req.body;
  
  // Step 1: Find user in database
  const user = await prisma.user.findUnique({
    where: { email }
  });
  
  // Step 2: Verify password
  const isPasswordValid = await bcrypt.compare(password, user.password);
  
  // Step 3: Generate JWT token
  const token = jwt.sign({ userId: user.id, role: user.role }, JWT_SECRET);
  
  // ✅ DATABASE UPDATE HAPPENS HERE:
  // Audit log is created by middleware
  
  return res.json({ token, user });
};
```

### Middleware Audit Log (Automatic Update)
**Location:** `backend/src/middlewares/auditLog.ts` (Line 10-35)

```typescript
export const auditLog = async (req: Request, res: Response, next: NextFunction) => {
  // ✅ THIS INSERTS INTO DATABASE
  await prisma.auditLog.create({
    data: {
      userId: req.user.id,           // User who logged in
      action: 'LOGIN',                // What action
      resource: 'users',              // Which resource
      details: {
        success: true,
        method: 'email_password',
        role: req.user.role,
        timestamp: new Date()
      },
      ipAddress: req.ip,              // Where from
      userAgent: req.headers['user-agent']
    }
  });
  
  next();
};
```

### Database Changes
**Tables Updated:**
- ✅ `audit_logs` - **+1 row** (new login record)

**SQL Equivalent:**
```sql
-- This happens automatically when user logs in
INSERT INTO audit_logs (id, user_id, action, resource, details, ip_address, user_agent, created_at)
VALUES (
  UUID(),
  'patient-uuid-0001',
  'LOGIN',
  'users',
  '{"success":true,"method":"email_password","role":"PATIENT"}',
  '192.168.1.105',
  'Mozilla/5.0...',
  NOW(3)
);
```

---

## 2️⃣ PATIENT REGISTRATION FLOW

### Frontend Action (What Receptionist Does)
**Location:** `frontend/src/pages/Patients.tsx` (Line 50-85)

```typescript
const handleCreatePatient = async () => {
  // Receptionist fills form and clicks "Register Patient"
  const response = await api.post('/api/patients', {
    // User account data
    email: 'newpatient@email.com',
    password: 'patient123',
    
    // Patient profile data
    firstName: 'Emily',
    lastName: 'Anderson',
    dob: '1992-03-25',
    gender: 'FEMALE',
    bloodGroup: 'A_POSITIVE',
    phone: '+1-555-9999',
    address: '999 Health Street, Springfield, IL',
    emergencyContact: {
      name: 'Michael Anderson',
      phone: '+1-555-9998',
      relation: 'Husband'
    }
  });
  
  // Patient added to list
  setPatients([...patients, response.data]);
};
```

### Backend Processing (Where Updates Happen)
**Location:** `backend/src/controllers/patientController.ts` (Line 20-80)

```typescript
export const createPatient = async (req: Request, res: Response) => {
  const { email, password, firstName, lastName, dob, gender, bloodGroup, phone, address, emergencyContact } = req.body;
  
  // ✅ DATABASE UPDATE 1: Create user account
  const hashedPassword = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({
    data: {
      id: uuidv4(),
      email: email,
      password: hashedPassword,
      role: 'PATIENT',
      active: true
    }
  });
  
  // ✅ DATABASE UPDATE 2: Create patient profile
  const patient = await prisma.patient.create({
    data: {
      id: uuidv4(),
      userId: user.id,
      firstName: firstName,
      lastName: lastName,
      dob: new Date(dob),
      gender: gender,
      bloodGroup: bloodGroup,
      phone: phone,
      address: address,
      emergencyContact: emergencyContact  // JSON stored
    }
  });
  
  // ✅ DATABASE UPDATE 3: Audit log (via middleware)
  // Automatically logged by auditLog middleware
  
  return res.status(201).json(patient);
};
```

### Database Changes
**Tables Updated:**
- ✅ `users` - **+1 row** (new user account)
- ✅ `patients` - **+1 row** (patient profile)
- ✅ `audit_logs` - **+1 row** (creation logged)

**SQL Equivalent:**
```sql
-- Update 1: Create user
INSERT INTO users (id, email, password, role, active, created_at, updated_at)
VALUES ('new-uuid', 'newpatient@email.com', '$2b$10$hash...', 'PATIENT', TRUE, NOW(3), NOW(3));

-- Update 2: Create patient
INSERT INTO patients (id, user_id, first_name, last_name, dob, gender, blood_group, phone, address, emergency_contact, created_at, updated_at)
VALUES ('patient-uuid', 'new-uuid', 'Emily', 'Anderson', '1992-03-25', 'FEMALE', 'A_POSITIVE', '+1-555-9999', '999 Health St', '{"name":"Michael Anderson",...}', NOW(3), NOW(3));

-- Update 3: Audit log
INSERT INTO audit_logs (id, user_id, action, resource, details, created_at)
VALUES (UUID(), 'receptionist-uuid', 'CREATE_PATIENT', 'patients', '{"patientId":"patient-uuid",...}', NOW(3));
```

---

## 3️⃣ BOOK APPOINTMENT FLOW

### Frontend Action (What Receptionist/Patient Does)
**Location:** `frontend/src/pages/Appointments.tsx` (Line 100-140)

```typescript
const handleBookAppointment = async () => {
  // User selects doctor, date, time, and clicks "Book Appointment"
  const response = await api.post('/api/appointments', {
    patientId: 'patient-profile-0001',
    doctorId: 'doctor-profile-0001',
    scheduledStart: '2025-12-10T14:00:00',  // Selected date/time
    scheduledEnd: '2025-12-10T15:00:00',
    reason: 'Annual checkup'
  });
  
  // Appointment appears in calendar
  setAppointments([...appointments, response.data]);
};
```

### Backend Processing (Where Updates Happen)
**Location:** `backend/src/controllers/appointmentController.ts` (Line 25-100)

```typescript
export const createAppointment = async (req: Request, res: Response) => {
  const { patientId, doctorId, scheduledStart, scheduledEnd, reason } = req.body;
  
  // Step 1: Validate doctor availability
  const doctor = await prisma.doctor.findUnique({
    where: { id: doctorId },
    select: { availability: true }
  });
  
  // Check if requested time matches doctor's schedule
  const isAvailable = checkDoctorAvailability(doctor.availability, scheduledStart);
  if (!isAvailable) {
    throw new Error('Doctor not available at this time');
  }
  
  // Step 2: Check for overlapping appointments
  const overlapping = await prisma.appointment.findFirst({
    where: {
      doctorId: doctorId,
      status: 'SCHEDULED',
      OR: [
        {
          scheduledStart: { lte: new Date(scheduledStart) },
          scheduledEnd: { gt: new Date(scheduledStart) }
        }
      ]
    }
  });
  
  if (overlapping) {
    throw new Error('Time slot already booked');
  }
  
  // ✅ DATABASE UPDATE: Create appointment
  const appointment = await prisma.appointment.create({
    data: {
      id: uuidv4(),
      patientId: patientId,
      doctorId: doctorId,
      scheduledStart: new Date(scheduledStart),
      scheduledEnd: new Date(scheduledEnd),
      status: 'SCHEDULED',
      reason: reason,
      createdBy: req.user.id
    },
    include: {
      patient: true,
      doctor: true
    }
  });
  
  // ✅ Audit log created automatically by middleware
  
  return res.status(201).json(appointment);
};
```

### Database Changes
**Tables Updated:**
- ✅ `appointments` - **+1 row** (new appointment)
- ✅ `audit_logs` - **+1 row** (booking logged)

**SQL Equivalent:**
```sql
-- Update 1: Create appointment
INSERT INTO appointments (id, patient_id, doctor_id, scheduled_start, scheduled_end, status, reason, created_by, created_at, updated_at)
VALUES ('appt-uuid', 'patient-uuid', 'doctor-uuid', '2025-12-10 14:00:00', '2025-12-10 15:00:00', 'SCHEDULED', 'Annual checkup', 'receptionist-uuid', NOW(3), NOW(3));

-- Update 2: Audit log
INSERT INTO audit_logs (id, user_id, action, resource, details, created_at)
VALUES (UUID(), 'receptionist-uuid', 'CREATE_APPOINTMENT', 'appointments', '{"appointmentId":"appt-uuid","doctorId":"doctor-uuid"}', NOW(3));
```

---

## 4️⃣ COMPLETE APPOINTMENT FLOW

### Frontend Action (What Doctor Does)
**Location:** `frontend/src/pages/Appointments.tsx` (Line 200-230)

```typescript
const handleCompleteAppointment = async (appointmentId: string) => {
  // Doctor clicks "Complete" and adds notes
  const response = await api.patch(`/api/appointments/${appointmentId}`, {
    status: 'COMPLETED',
    notes: 'Patient is healthy. Prescribed vitamins. Follow-up in 6 months.'
  });
  
  // Appointment status updates to "Completed"
  setAppointments(appointments.map(apt => 
    apt.id === appointmentId ? response.data : apt
  ));
};
```

### Backend Processing (Where Update Happens)
**Location:** `backend/src/controllers/appointmentController.ts` (Line 150-180)

```typescript
export const updateAppointment = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { status, notes } = req.body;
  
  // ✅ DATABASE UPDATE: Update appointment status and notes
  const appointment = await prisma.appointment.update({
    where: { id },
    data: {
      status: status,        // SCHEDULED → COMPLETED
      notes: notes,          // Doctor's notes added
      updatedAt: new Date()
    },
    include: {
      patient: true,
      doctor: true
    }
  });
  
  // ✅ Audit log created automatically
  
  return res.json(appointment);
};
```

### Database Changes
**Tables Updated:**
- ✅ `appointments` - **1 row UPDATED** (status changed, notes added)
- ✅ `audit_logs` - **+1 row** (update logged)

**SQL Equivalent:**
```sql
-- Update 1: Change appointment status
UPDATE appointments
SET 
  status = 'COMPLETED',
  notes = 'Patient is healthy. Prescribed vitamins...',
  updated_at = NOW(3)
WHERE id = 'appointment-uuid';

-- Update 2: Audit log
INSERT INTO audit_logs (id, user_id, action, resource, details, created_at)
VALUES (UUID(), 'doctor-uuid', 'UPDATE_APPOINTMENT', 'appointments', '{"appointmentId":"appt-uuid","status":"COMPLETED"}', NOW(3));
```

---

## 5️⃣ CREATE PRESCRIPTION FLOW

### Frontend Action (What Doctor Does)
**Location:** `frontend/src/pages/Prescriptions.tsx` (Line 80-140)

```typescript
const handleCreatePrescription = async () => {
  // Doctor adds medications and clicks "Create Prescription"
  const response = await api.post('/api/prescriptions', {
    appointmentId: 'appointment-0003',
    patientId: 'patient-profile-0003',
    notes: 'Take all medications with food. Rest for 2 weeks.',
    items: [
      {
        medicineName: 'Ibuprofen',
        dosage: '400mg',
        frequency: 'Three times daily after meals',
        durationDays: 7
      },
      {
        medicineName: 'Vitamin D3',
        dosage: '1000 IU',
        frequency: 'Once daily',
        durationDays: 30
      }
    ]
  });
  
  // Prescription added to list
  setPrescriptions([...prescriptions, response.data]);
};
```

### Backend Processing (Where Updates Happen)
**Location:** `backend/src/controllers/prescriptionController.ts` (Line 20-90)

```typescript
export const createPrescription = async (req: Request, res: Response) => {
  const { appointmentId, patientId, notes, items } = req.body;
  
  // Verify doctor is authorized (must be the attending doctor)
  const appointment = await prisma.appointment.findUnique({
    where: { id: appointmentId },
    select: { doctorId: true, status: true }
  });
  
  if (appointment.doctorId !== req.user.id) {
    throw new Error('Unauthorized: Not the attending doctor');
  }
  
  // ✅ DATABASE UPDATE 1: Create prescription record
  const prescription = await prisma.prescription.create({
    data: {
      id: uuidv4(),
      appointmentId: appointmentId,
      patientId: patientId,
      doctorId: req.user.id,
      notes: notes,
      issuedAt: new Date()
    }
  });
  
  // ✅ DATABASE UPDATE 2: Create prescription items (medications)
  const prescriptionItems = await Promise.all(
    items.map(item => 
      prisma.prescriptionItem.create({
        data: {
          id: uuidv4(),
          prescriptionId: prescription.id,
          medicineName: item.medicineName,
          dosage: item.dosage,
          frequency: item.frequency,
          durationDays: item.durationDays
        }
      })
    )
  );
  
  // ✅ DATABASE UPDATE 3: Audit log (via middleware)
  
  return res.status(201).json({
    ...prescription,
    items: prescriptionItems
  });
};
```

### Database Changes
**Tables Updated:**
- ✅ `prescriptions` - **+1 row** (new prescription)
- ✅ `prescription_items` - **+2 rows** (medications)
- ✅ `audit_logs` - **+1 row** (creation logged)

**SQL Equivalent:**
```sql
-- Update 1: Create prescription
INSERT INTO prescriptions (id, appointment_id, patient_id, doctor_id, issued_at, notes, created_at, updated_at)
VALUES ('rx-uuid', 'appt-uuid', 'patient-uuid', 'doctor-uuid', NOW(3), 'Take with food...', NOW(3), NOW(3));

-- Update 2a: Add medication 1
INSERT INTO prescription_items (id, prescription_id, medicine_name, dosage, frequency, duration_days)
VALUES ('item-uuid-1', 'rx-uuid', 'Ibuprofen', '400mg', 'Three times daily', 7);

-- Update 2b: Add medication 2
INSERT INTO prescription_items (id, prescription_id, medicine_name, dosage, frequency, duration_days)
VALUES ('item-uuid-2', 'rx-uuid', 'Vitamin D3', '1000 IU', 'Once daily', 30);

-- Update 3: Audit log
INSERT INTO audit_logs (id, user_id, action, resource, details, created_at)
VALUES (UUID(), 'doctor-uuid', 'CREATE_PRESCRIPTION', 'prescriptions', '{"prescriptionId":"rx-uuid","medicationCount":2}', NOW(3));
```

---

## 6️⃣ CANCEL APPOINTMENT FLOW

### Frontend Action (What Patient/Receptionist Does)
**Location:** `frontend/src/pages/Appointments.tsx` (Line 250-275)

```typescript
const handleCancelAppointment = async (appointmentId: string) => {
  // User clicks "Cancel Appointment" button
  const response = await api.patch(`/api/appointments/${appointmentId}`, {
    status: 'CANCELLED'
  });
  
  // Appointment marked as cancelled
  setAppointments(appointments.map(apt => 
    apt.id === appointmentId ? response.data : apt
  ));
};
```

### Backend Processing (Where Update Happens)
**Location:** `backend/src/controllers/appointmentController.ts` (Line 150-180)

```typescript
export const updateAppointment = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { status } = req.body;
  
  // ✅ DATABASE UPDATE: Change appointment status
  const appointment = await prisma.appointment.update({
    where: { id },
    data: {
      status: status,        // SCHEDULED → CANCELLED
      updatedAt: new Date()
    }
  });
  
  // ✅ Audit log created automatically
  
  return res.json(appointment);
};
```

### Database Changes
**Tables Updated:**
- ✅ `appointments` - **1 row UPDATED** (status changed)
- ✅ `audit_logs` - **+1 row** (cancellation logged)

**SQL Equivalent:**
```sql
-- Update 1: Cancel appointment
UPDATE appointments
SET 
  status = 'CANCELLED',
  updated_at = NOW(3)
WHERE id = 'appointment-uuid';

-- Update 2: Audit log
INSERT INTO audit_logs (id, user_id, action, resource, details, created_at)
VALUES (UUID(), 'patient-uuid', 'CANCEL_APPOINTMENT', 'appointments', '{"appointmentId":"appt-uuid"}', NOW(3));
```

---

## 7️⃣ HOW TO VERIFY UPDATES

### Method 1: Use MySQL Workbench / Command Line

```sql
-- Check recent logins
SELECT * FROM audit_logs 
WHERE action = 'LOGIN' 
ORDER BY created_at DESC 
LIMIT 5;

-- Check patient registrations
SELECT u.email, p.first_name, p.last_name, p.created_at
FROM patients p
JOIN users u ON p.user_id = u.id
ORDER BY p.created_at DESC;

-- Check appointments
SELECT 
  a.scheduled_start,
  a.status,
  CONCAT(p.first_name, ' ', p.last_name) AS patient,
  CONCAT(d.first_name, ' ', d.last_name) AS doctor
FROM appointments a
JOIN patients p ON a.patient_id = p.id
JOIN doctors d ON a.doctor_id = d.id
ORDER BY a.created_at DESC;

-- Check prescriptions
SELECT 
  pr.issued_at,
  CONCAT(p.first_name, ' ', p.last_name) AS patient,
  COUNT(pri.id) AS medication_count
FROM prescriptions pr
JOIN patients p ON pr.patient_id = p.id
LEFT JOIN prescription_items pri ON pr.id = pri.prescription_id
GROUP BY pr.id
ORDER BY pr.issued_at DESC;
```

### Method 2: Check Backend Logs
**Location:** `backend/logs/combined.log`

```bash
# View recent database operations
tail -f backend/logs/combined.log
```

### Method 3: Use Prisma Studio
```bash
cd backend
npx prisma studio
```
Opens at `http://localhost:5555` - Visual database browser

---

## 📊 COMPLETE DATA FLOW DIAGRAM

```
USER ACTION (Frontend)
    ↓
API REQUEST (axios/fetch)
    ↓
EXPRESS ROUTE (/api/...)
    ↓
AUTHENTICATION MIDDLEWARE (verify JWT)
    ↓
AUTHORIZATION MIDDLEWARE (check role)
    ↓
CONTROLLER (business logic)
    ↓
PRISMA ORM (database operations)
    ↓
MYSQL DATABASE (data stored)
    ↓
AUDIT LOG MIDDLEWARE (log action)
    ↓
RESPONSE (data sent back)
    ↓
FRONTEND UPDATE (UI reflects changes)
```

---

## 🎯 DEMONSTRATION CHECKLIST FOR INSTRUCTOR

Show the following sequence:

1. ✅ **Open application** (`http://localhost:5173`)
2. ✅ **Login as patient** → Check `audit_logs` table for new LOGIN entry
3. ✅ **Book appointment** → Check `appointments` table for new row
4. ✅ **Login as doctor** → Check `audit_logs` table again
5. ✅ **Complete appointment** → Check `appointments` table for status change
6. ✅ **Create prescription** → Check `prescriptions` + `prescription_items` tables
7. ✅ **Show audit trail** → Display all operations in `audit_logs`

---

## 📝 KEY POINTS TO HIGHLIGHT

1. **Every user action triggers database updates** (via Prisma ORM)
2. **All changes are logged** in `audit_logs` for security compliance
3. **Multi-table operations** maintain data integrity (foreign keys)
4. **Real-time updates** reflected immediately in frontend
5. **Transaction safety** ensures data consistency
6. **Role-based access** controls who can update what

---

**Document Created:** December 7, 2025  
**For:** Database Project Demonstration  
**Repository:** https://github.com/kushall49/Hospital-Booking-DBS-
