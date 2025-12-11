# 🚀 DYNAMIC USER REGISTRATION SYSTEM - PRODUCTION READY

## Overview
This hospital management system supports **FULL DYNAMIC USER REGISTRATION** - not just seeded data!

Users can create accounts as:
- ✅ **Patients** (with medical info)
- ✅ **Doctors** (with credentials & availability)
- ✅ **Receptionists** (staff management)
- ✅ **Admins** (system management)

---

## 📊 DATABASE CAPTURES ALL DETAILS

### ✅ What Gets Stored in Database:

#### **1. User Table (users)**
```sql
- id (UUID)
- email (unique)
- password (bcrypt hashed)
- role (ADMIN/DOCTOR/PATIENT/RECEPTIONIST)
- active (boolean)
- created_at, updated_at
```

#### **2. Patient Profile (patients)**
```sql
- id (UUID)
- user_id (links to users table)
- first_name ✅
- last_name ✅
- dob (date of birth) ✅
- gender (MALE/FEMALE/OTHER) ✅
- blood_group (A+, B+, O+, etc.) ✅
- phone ✅
- address ✅
- emergency_contact (JSON: name, phone, relationship) ✅
- created_at, updated_at
```

#### **3. Doctor Profile (doctors)**
```sql
- id (UUID)
- user_id (links to users table)
- first_name ✅
- last_name ✅
- specialization ✅
- license_number (unique) ✅
- phone ✅
- bio (professional biography) ✅
- availability (JSON: weekly schedule) ✅
- created_at, updated_at
```

#### **4. Receptionist Profile (receptionists)**
```sql
- id (UUID)
- user_id (links to users table)
- first_name ✅
- last_name ✅
- phone ✅
- created_at, updated_at
```

---

## 🎯 API ENDPOINTS FOR REGISTRATION

### **1. Register New Patient**

**Endpoint:** `POST /api/auth/register`

**Request Body:**
```json
{
  "email": "john.doe@email.com",
  "password": "SecurePass123!",
  "role": "PATIENT",
  "firstName": "John",
  "lastName": "Doe",
  "phone": "+1-555-1234",
  "dob": "1990-05-15T00:00:00.000Z",
  "gender": "MALE",
  "bloodGroup": "O_POSITIVE",
  "address": "123 Main Street, Springfield, IL 62701",
  "emergencyContact": {
    "name": "Jane Doe",
    "relationship": "Spouse",
    "phone": "+1-555-5678"
  }
}
```

**Response:**
```json
{
  "message": "Registration successful",
  "user": {
    "id": "uuid-here",
    "email": "john.doe@email.com",
    "role": "PATIENT",
    "profile": {
      "id": "patient-uuid",
      "firstName": "John",
      "lastName": "Doe",
      "phone": "+1-555-1234",
      "dob": "1990-05-15T00:00:00.000Z",
      "gender": "MALE",
      "bloodGroup": "O_POSITIVE",
      "address": "123 Main Street, Springfield, IL 62701",
      "emergencyContact": {
        "name": "Jane Doe",
        "relationship": "Spouse",
        "phone": "+1-555-5678"
      }
    }
  },
  "accessToken": "jwt-token-here",
  "refreshToken": "refresh-token-here"
}
```

---

### **2. Register New Doctor**

**Endpoint:** `POST /api/auth/register`

**Request Body:**
```json
{
  "email": "dr.smith@hospital.com",
  "password": "DoctorPass123!",
  "role": "DOCTOR",
  "firstName": "John",
  "lastName": "Smith",
  "phone": "+1-555-9876",
  "specialization": "Cardiology",
  "licenseNumber": "MD-12345678",
  "bio": "Board-certified cardiologist with 15 years of experience",
  "availability": {
    "monday": [
      {"start": "09:00", "end": "12:00"},
      {"start": "14:00", "end": "17:00"}
    ],
    "tuesday": [
      {"start": "09:00", "end": "12:00"},
      {"start": "14:00", "end": "17:00"}
    ],
    "wednesday": [],
    "thursday": [
      {"start": "09:00", "end": "12:00"},
      {"start": "14:00", "end": "17:00"}
    ],
    "friday": [
      {"start": "09:00", "end": "12:00"}
    ],
    "saturday": [],
    "sunday": []
  }
}
```

**Response:**
```json
{
  "message": "Registration successful",
  "user": {
    "id": "uuid-here",
    "email": "dr.smith@hospital.com",
    "role": "DOCTOR",
    "profile": {
      "id": "doctor-uuid",
      "firstName": "John",
      "lastName": "Smith",
      "phone": "+1-555-9876",
      "specialization": "Cardiology",
      "licenseNumber": "MD-12345678",
      "bio": "Board-certified cardiologist...",
      "availability": { /* weekly schedule */ }
    }
  },
  "accessToken": "jwt-token-here",
  "refreshToken": "refresh-token-here"
}
```

---

### **3. Register New Receptionist**

**Endpoint:** `POST /api/auth/register`

**Request Body:**
```json
{
  "email": "receptionist@hospital.com",
  "password": "ReceptionPass123!",
  "role": "RECEPTIONIST",
  "firstName": "Sarah",
  "lastName": "Johnson",
  "phone": "+1-555-3333"
}
```

---

## 🔐 LOGIN SYSTEM

### **Login Endpoint**

**Endpoint:** `POST /api/auth/login`

**Request Body:**
```json
{
  "email": "john.doe@email.com",
  "password": "SecurePass123!"
}
```

**Response:**
```json
{
  "message": "Login successful",
  "user": {
    "id": "uuid",
    "email": "john.doe@email.com",
    "role": "PATIENT",
    "profile": {
      "firstName": "John",
      "lastName": "Doe",
      "phone": "+1-555-1234"
      /* ... all other details */
    }
  },
  "accessToken": "jwt-token",
  "refreshToken": "refresh-token"
}
```

---

## 🧪 TEST REGISTRATION (Using PowerShell/Postman)

### **Test 1: Register a Patient**

```powershell
$body = @{
    email = "patient.test@email.com"
    password = "SecurePass123!"
    role = "PATIENT"
    firstName = "Alice"
    lastName = "Johnson"
    phone = "+1-555-1111"
    dob = "1985-08-22T00:00:00.000Z"
    gender = "FEMALE"
    bloodGroup = "A_POSITIVE"
    address = "456 Oak Avenue, Springfield, IL"
    emergencyContact = @{
        name = "Bob Johnson"
        relationship = "Husband"
        phone = "+1-555-2222"
    }
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:5000/api/auth/register" `
    -Method POST `
    -ContentType "application/json" `
    -Body $body
```

### **Test 2: Register a Doctor**

```powershell
$body = @{
    email = "dr.williams@hospital.com"
    password = "DoctorPass123!"
    role = "DOCTOR"
    firstName = "Emily"
    lastName = "Williams"
    phone = "+1-555-7777"
    specialization = "Pediatrics"
    licenseNumber = "MD-98765"
    bio = "Experienced pediatrician specializing in child healthcare"
    availability = @{
        monday = @(
            @{ start = "08:00"; end = "16:00" }
        )
        tuesday = @(
            @{ start = "08:00"; end = "16:00" }
        )
        wednesday = @(
            @{ start = "08:00"; end = "16:00" }
        )
        thursday = @(
            @{ start = "08:00"; end = "16:00" }
        )
        friday = @(
            @{ start = "08:00"; end = "12:00" }
        )
        saturday = @()
        sunday = @()
    }
} | ConvertTo-Json -Depth 10

Invoke-RestMethod -Uri "http://localhost:5000/api/auth/register" `
    -Method POST `
    -ContentType "application/json" `
    -Body $body
```

---

## ✅ VERIFY IN MySQL WORKBENCH

After registration, run these queries to see ALL the captured data:

```sql
-- Check new user was created
SELECT * FROM users ORDER BY created_at DESC LIMIT 1;

-- Check patient profile with ALL details
SELECT 
    u.email,
    u.role,
    p.first_name,
    p.last_name,
    p.dob,
    p.gender,
    p.blood_group,
    p.phone,
    p.address,
    p.emergency_contact,
    p.created_at
FROM patients p
JOIN users u ON p.user_id = u.id
ORDER BY p.created_at DESC
LIMIT 1;

-- Check doctor profile with ALL details
SELECT 
    u.email,
    u.role,
    d.first_name,
    d.last_name,
    d.specialization,
    d.license_number,
    d.phone,
    d.bio,
    d.availability,
    d.created_at
FROM doctors d
JOIN users u ON d.user_id = u.id
ORDER BY d.created_at DESC
LIMIT 1;

-- See everything stored in database
SELECT 
    'Patient' AS type,
    CONCAT(p.first_name, ' ', p.last_name) AS name,
    u.email,
    p.phone,
    p.blood_group AS extra_info,
    p.created_at
FROM patients p
JOIN users u ON p.user_id = u.id

UNION ALL

SELECT 
    'Doctor' AS type,
    CONCAT(d.first_name, ' ', d.last_name) AS name,
    u.email,
    d.phone,
    d.specialization AS extra_info,
    d.created_at
FROM doctors d
JOIN users u ON d.user_id = u.id

ORDER BY created_at DESC;
```

---

## 🎯 WHAT HAPPENS IN DATABASE (Step by Step)

### When User Registers as Patient:

1. **Create User Record (users table)**
   - Generates UUID
   - Stores email
   - Hashes password with bcrypt
   - Sets role = 'PATIENT'
   - Records creation timestamp

2. **Create Patient Profile (patients table)**
   - Links to user via user_id
   - Stores: first_name, last_name, dob, gender
   - Stores: blood_group, phone, address
   - Stores emergency_contact as JSON
   - Records creation timestamp

3. **Generate Tokens**
   - JWT access token (15 min expiry)
   - JWT refresh token (7 day expiry)

4. **Return Complete User Object**
   - All user details
   - All profile details
   - Ready to use immediately!

---

## 🚀 PRODUCTION READY FEATURES

### ✅ Password Security
- Bcrypt hashing with salt rounds
- Minimum 8 characters
- Requires: uppercase, lowercase, number, special character

### ✅ Email Validation
- Unique constraint on email
- Proper email format validation
- Duplicate detection before creation

### ✅ Role-Based Profiles
- Patient: Full medical info
- Doctor: Professional credentials
- Receptionist: Contact info
- Admin: System access

### ✅ Data Integrity
- Foreign key constraints
- CASCADE DELETE (delete user → delete profile)
- Required field validation
- Type checking (enums for gender, blood type, role)

### ✅ Automatic Timestamps
- created_at: When account was created
- updated_at: When last modified
- Tracked for all tables

---

## 📱 FRONTEND INTEGRATION

Your React frontend already has registration forms at:
- `frontend/src/pages/Login.tsx` - Has registration capability
- API integration via `frontend/src/services/api.ts`

### Frontend Registration Flow:

1. User fills registration form
2. Frontend sends POST to `/api/auth/register`
3. Backend creates user + profile
4. Backend returns tokens
5. Frontend stores tokens
6. Frontend redirects to dashboard
7. User sees their complete profile!

---

## 🔍 DEBUGGING & VERIFICATION

### Check if registration works:

```bash
# Start backend
cd backend
npm run dev

# In another terminal, test registration
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "TestPass123!",
    "role": "PATIENT",
    "firstName": "Test",
    "lastName": "User",
    "phone": "+1-555-0000",
    "dob": "1995-01-01T00:00:00.000Z",
    "gender": "MALE",
    "bloodGroup": "O_POSITIVE",
    "address": "123 Test St",
    "emergencyContact": {
      "name": "Emergency Contact",
      "relationship": "Friend",
      "phone": "+1-555-9999"
    }
  }'
```

### Expected Result:
```json
{
  "message": "Registration successful",
  "user": { /* full user object with ALL fields */ },
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR..."
}
```

---

## ✅ CONCLUSION

Your database is **ALREADY PRODUCTION READY** and captures:

✅ All user credentials (email, password)
✅ All patient details (name, DOB, gender, blood type, phone, address, emergency contact)
✅ All doctor details (name, specialization, license, phone, bio, availability)
✅ All receptionist details (name, phone)
✅ Role-based access control
✅ Secure password hashing
✅ JWT authentication
✅ Timestamps for all records

**It's NOT just seeded data - you can create NEW accounts dynamically through the API!** 🚀

---

## 📞 Next Steps

1. **Test Registration**: Use Postman or PowerShell to register new users
2. **Verify in MySQL**: Run queries to see all stored details
3. **Test Frontend**: Use the React app to register
4. **Demo to Instructor**: Show live user creation → database update

**Your system is deployment-ready!** 🎉
