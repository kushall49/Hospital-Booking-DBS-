# 👨‍⚕️ Doctors Table Documentation

## Overview
The `doctors` table contains detailed profiles of medical practitioners, including their specializations, licensing information, contact details, and weekly availability schedules for appointment booking.

## Table Structure

```sql
CREATE TABLE `doctors` (
  `id` VARCHAR(36) PRIMARY KEY,
  `user_id` VARCHAR(36) UNIQUE NOT NULL,
  `first_name` VARCHAR(191) NOT NULL,
  `last_name` VARCHAR(191) NOT NULL,
  `specialization` VARCHAR(191) NOT NULL,
  `license_number` VARCHAR(191) UNIQUE NOT NULL,
  `phone` VARCHAR(191) NOT NULL,
  `bio` TEXT,
  `availability` JSON NOT NULL,
  `created_at` DATETIME(3) DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` DATETIME(3) ON UPDATE CURRENT_TIMESTAMP(3),
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```

## Column Details

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | VARCHAR(36) | PRIMARY KEY | UUID v4 for doctor record |
| `user_id` | VARCHAR(36) | UNIQUE, FK, NOT NULL | Links to users table (one-to-one) |
| `first_name` | VARCHAR(191) | NOT NULL | Doctor's first name |
| `last_name` | VARCHAR(191) | NOT NULL | Doctor's last name |
| `specialization` | VARCHAR(191) | NOT NULL | Medical specialty/field |
| `license_number` | VARCHAR(191) | UNIQUE, NOT NULL | Medical license ID (government issued) |
| `phone` | VARCHAR(191) | NOT NULL | Direct contact number |
| `bio` | TEXT | NULLABLE | Professional biography (up to 65KB) |
| `availability` | JSON | NOT NULL | Weekly schedule with time slots |
| `created_at` | DATETIME(3) | DEFAULT NOW | Profile creation timestamp |
| `updated_at` | DATETIME(3) | AUTO UPDATE | Last profile modification |

## Relationships

### Parent Table
```
users (1) ──→ (1) doctors
```
- **Cascade Delete**: Deleting user account removes doctor record

### Child Tables (One-to-Many)
```
doctors (1) ──→ (N) appointments
doctors (1) ──→ (N) prescriptions
```

## Specialization Categories

Common specializations in the system:

| Category | Examples |
|----------|----------|
| **Primary Care** | General Practitioner, Family Medicine, Internal Medicine |
| **Surgery** | General Surgery, Orthopedic Surgery, Neurosurgery, Cardiothoracic |
| **Internal Medicine** | Cardiology, Gastroenterology, Nephrology, Pulmonology |
| **Diagnostics** | Radiology, Pathology, Laboratory Medicine |
| **Pediatrics** | Pediatrician, Pediatric Surgery, Neonatology |
| **Obstetrics** | OB/GYN, Maternal-Fetal Medicine |
| **Mental Health** | Psychiatry, Psychology, Addiction Medicine |
| **Other** | Dermatology, Ophthalmology, ENT, Oncology |

## JSON Schema - Availability

The `availability` field stores weekly working hours:

```typescript
interface Availability {
  [day: string]: TimeSlot[];
}

interface TimeSlot {
  start: string; // Format: "HH:MM" (24-hour)
  end: string;   // Format: "HH:MM" (24-hour)
}
```

### Example
```json
{
  "monday": [
    { "start": "09:00", "end": "12:00" },
    { "start": "14:00", "end": "17:00" }
  ],
  "tuesday": [
    { "start": "09:00", "end": "12:00" },
    { "start": "14:00", "end": "17:00" }
  ],
  "wednesday": [
    { "start": "09:00", "end": "13:00" }
  ],
  "thursday": [
    { "start": "09:00", "end": "12:00" },
    { "start": "14:00", "end": "17:00" }
  ],
  "friday": [
    { "start": "09:00", "end": "12:00" }
  ],
  "saturday": [],
  "sunday": []
}
```

### Availability Rules
- Days with no slots: `[]` (empty array)
- Slots must not overlap within same day
- Start time must be before end time
- Times in 24-hour format (00:00 - 23:59)
- Minimum slot duration: 15 minutes
- Maximum slots per day: 4

## Indexes

| Index Name | Type | Columns | Purpose |
|------------|------|---------|---------|
| PRIMARY | Clustered | `id` | Fast doctor lookup |
| `doctors_user_id_key` | Unique | `user_id` | Enforce 1:1 with users |
| `doctors_license_number_key` | Unique | `license_number` | Prevent duplicate licenses |

## Sample Data

```sql
INSERT INTO doctors VALUES (
  'doctor-uuid-1',
  'user-uuid-1',
  'John',
  'Smith',
  'Cardiology',
  'MD-12345678',
  '+1234567890',
  'Dr. Smith is a board-certified cardiologist with 15 years of experience...',
  '{
    "monday": [{"start":"09:00","end":"12:00"},{"start":"14:00","end":"17:00"}],
    "tuesday": [{"start":"09:00","end":"12:00"},{"start":"14:00","end":"17:00"}],
    "wednesday": [{"start":"09:00","end":"13:00"}],
    "thursday": [{"start":"09:00","end":"12:00"},{"start":"14:00","end":"17:00"}],
    "friday": [{"start":"09:00","end":"12:00"}],
    "saturday": [],
    "sunday": []
  }',
  '2025-01-01 10:00:00',
  '2025-01-01 10:00:00'
);
```

## Business Logic

### Appointment Slot Generation
```typescript
function generateAvailableSlots(
  doctor: Doctor,
  date: Date,
  slotDuration: number = 60 // minutes
): TimeSlot[] {
  const dayOfWeek = date.toLocaleDateString('en-US', { 
    weekday: 'long' 
  }).toLowerCase();
  
  const dayAvailability = doctor.availability[dayOfWeek] || [];
  const slots: TimeSlot[] = [];
  
  for (const block of dayAvailability) {
    let current = parseTime(block.start);
    const end = parseTime(block.end);
    
    while (current + slotDuration <= end) {
      slots.push({
        start: formatTime(current),
        end: formatTime(current + slotDuration)
      });
      current += slotDuration;
    }
  }
  
  // Filter out booked slots (check appointments table)
  return filterBookedSlots(slots, doctor.id, date);
}
```

### License Verification
- License numbers must match format: `MD-XXXXXXXX` (country-specific)
- Validation against medical board API (external service)
- Annual renewal check (license expiry tracking)

### Bio Sanitization
- Strip HTML tags to prevent XSS
- Limit to 5000 characters
- Allow basic markdown formatting
- Filter profanity/inappropriate content

## Common Queries

### Get Doctor with Availability
```typescript
const doctor = await prisma.doctor.findUnique({
  where: { id: doctorId },
  include: {
    user: {
      select: { email: true, active: true }
    }
  }
});
```

### Find Doctors by Specialization
```typescript
const cardiologists = await prisma.doctor.findMany({
  where: {
    specialization: { contains: 'Cardiology', mode: 'insensitive' }
  },
  orderBy: { lastName: 'asc' }
});
```

### Get Doctor's Schedule for Date Range
```typescript
const appointments = await prisma.appointment.findMany({
  where: {
    doctorId: doctorId,
    scheduledStart: {
      gte: startDate,
      lte: endDate
    }
  },
  orderBy: { scheduledStart: 'asc' },
  include: { patient: true }
});
```

### Update Availability
```typescript
await prisma.doctor.update({
  where: { id: doctorId },
  data: {
    availability: {
      monday: [{ start: "08:00", end: "16:00" }],
      tuesday: [{ start: "08:00", end: "16:00" }],
      // ... other days
    }
  }
});
```

### Search Doctors (Full-Text)
```typescript
const results = await prisma.doctor.findMany({
  where: {
    OR: [
      { firstName: { contains: query, mode: 'insensitive' } },
      { lastName: { contains: query, mode: 'insensitive' } },
      { specialization: { contains: query, mode: 'insensitive' } }
    ],
    user: { active: true }
  }
});
```

## Constraints & Validations

### Database Level
- ✅ `user_id` must reference valid user with role='DOCTOR'
- ✅ `license_number` must be unique system-wide
- ✅ CASCADE delete when user deleted
- ✅ `availability` must be valid JSON

### Application Level
- ✅ Name: 2-50 characters
- ✅ Specialization: From predefined list
- ✅ License: Matches country format (regex validation)
- ✅ Phone: Valid E.164 format
- ✅ Availability: Valid time slots, no overlaps
- ✅ Bio: Max 5000 characters, sanitized HTML

## Statistics & Reporting

### Doctor Workload Analysis
```typescript
const workload = await prisma.appointment.groupBy({
  by: ['doctorId'],
  where: {
    scheduledStart: {
      gte: startDate,
      lte: endDate
    }
  },
  _count: { id: true },
  orderBy: { _count: { id: 'desc' } }
});
```

### Popular Specializations
```typescript
const specializations = await prisma.doctor.groupBy({
  by: ['specialization'],
  _count: true,
  orderBy: { _count: { specialization: 'desc' } }
});
```

### Average Appointments per Doctor
```sql
SELECT 
  d.specialization,
  COUNT(a.id) / COUNT(DISTINCT d.id) as avg_appointments
FROM doctors d
LEFT JOIN appointments a ON d.id = a.doctor_id
WHERE a.scheduled_start >= DATE_SUB(NOW(), INTERVAL 30 DAY)
GROUP BY d.specialization;
```

## Performance Notes

- **Average Row Size**: ~2KB (including JSON availability)
- **Index Size**: ~100 bytes per row
- **Expected Growth**: ~5 new doctors per quarter
- **Query Performance**: 
  - By ID: O(1)
  - By specialization: O(n) - consider full-text index
  - Availability parsing: O(1) JSON access

## Onboarding Checklist

When adding new doctors:
- [ ] Verify medical license with issuing authority
- [ ] Collect professional certifications
- [ ] Photograph for profile picture (not in DB, stored separately)
- [ ] Setup user account with DOCTOR role
- [ ] Configure weekly availability
- [ ] Assign office/room number (separate table)
- [ ] Add to hospital directory
- [ ] Enable calendar integration
- [ ] Training on EMR system

## Security & Compliance

### Medical License Privacy
- License numbers are sensitive PII
- Only admins and the doctor themselves can view
- Logged when accessed for audit purposes

### Availability Manipulation
- Only doctor or admin can update availability
- Changes logged in `audit_logs`
- Patients cannot modify schedules

### Data Retention
- Inactive doctors retained for 7 years (legal requirement)
- Soft delete via `users.active = FALSE`
- Prescription history must remain accessible

---

**Related Tables**: [Users](./USERS.md) | [Appointments](./APPOINTMENTS.md) | [Prescriptions](./PRESCRIPTIONS.md)

**Last Updated**: November 24, 2025
