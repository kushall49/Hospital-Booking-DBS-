# 📅 Appointments Table Documentation

## Overview
The `appointments` table manages the scheduling system between patients and doctors. It tracks appointment status, timing, and includes metadata about who created the appointment (for administrative purposes).

## Table Structure

```sql
CREATE TABLE `appointments` (
  `id` VARCHAR(36) PRIMARY KEY,
  `patient_id` VARCHAR(36) NOT NULL,
  `doctor_id` VARCHAR(36) NOT NULL,
  `scheduled_start` DATETIME(3) NOT NULL,
  `scheduled_end` DATETIME(3) NOT NULL,
  `status` ENUM('SCHEDULED', 'COMPLETED', 'CANCELLED', 'NO_SHOW') DEFAULT 'SCHEDULED',
  `reason` TEXT,
  `notes` TEXT,
  `created_by` VARCHAR(36) NOT NULL,
  `created_at` DATETIME(3) DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` DATETIME(3) ON UPDATE CURRENT_TIMESTAMP(3),
  FOREIGN KEY (`patient_id`) REFERENCES `patients`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`doctor_id`) REFERENCES `doctors`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`created_by`) REFERENCES `users`(`id`),
  INDEX `appointments_doctor_id_scheduled_start_idx` (`doctor_id`, `scheduled_start`),
  INDEX `appointments_patient_id_idx` (`patient_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```

## Column Details

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | VARCHAR(36) | PRIMARY KEY | UUID v4 for appointment |
| `patient_id` | VARCHAR(36) | FK, NOT NULL | References patients table |
| `doctor_id` | VARCHAR(36) | FK, NOT NULL | References doctors table |
| `scheduled_start` | DATETIME(3) | NOT NULL | Appointment start time |
| `scheduled_end` | DATETIME(3) | NOT NULL | Appointment end time |
| `status` | ENUM | DEFAULT 'SCHEDULED' | Current appointment status |
| `reason` | TEXT | NULLABLE | Chief complaint/reason for visit |
| `notes` | TEXT | NULLABLE | Doctor's notes after appointment |
| `created_by` | VARCHAR(36) | FK, NOT NULL | User who scheduled (patient/receptionist/doctor) |
| `created_at` | DATETIME(3) | DEFAULT NOW | Booking timestamp |
| `updated_at` | DATETIME(3) | AUTO UPDATE | Last modification time |

## Relationships

### Parent Tables
```
patients (1) ──→ (N) appointments
doctors (1) ──→ (N) appointments
users (1) ──→ (N) appointments (as creator)
```

### Child Tables
```
appointments (1) ──→ (N) prescriptions
```

## Enum Values

### Appointment Status
| Value | Description | Workflow |
|-------|-------------|----------|
| `SCHEDULED` | Confirmed appointment, patient expected | Initial state when booked |
| `COMPLETED` | Appointment finished successfully | Doctor marks complete after consultation |
| `CANCELLED` | Appointment cancelled by patient/staff | Patient or admin cancels before start time |
| `NO_SHOW` | Patient didn't arrive for appointment | System/staff marks if patient absent >15min |

## State Transitions

```
┌──────────┐
│SCHEDULED │ (Initial State)
└────┬─────┘
     │
     ├─────► COMPLETED (Doctor completes consultation)
     │
     ├─────► CANCELLED (Patient/Admin cancels)
     │
     └─────► NO_SHOW (Patient doesn't arrive)

Note: Once in COMPLETED/CANCELLED/NO_SHOW, status cannot change
```

## Indexes

| Index Name | Type | Columns | Purpose |
|------------|------|---------|---------|
| PRIMARY | Clustered | `id` | Fast appointment lookup |
| `appointments_doctor_id_scheduled_start_idx` | Compound | `doctor_id`, `scheduled_start` | Doctor's daily schedule queries |
| `appointments_patient_id_idx` | Non-clustered | `patient_id` | Patient's appointment history |

## Sample Data

```sql
INSERT INTO appointments VALUES (
  'appt-uuid-1',
  'patient-uuid-1',
  'doctor-uuid-1',
  '2025-11-25 10:00:00',
  '2025-11-25 11:00:00',
  'SCHEDULED',
  'Annual checkup and blood pressure monitoring',
  NULL, -- Notes added after appointment
  'user-receptionist-uuid',
  '2025-11-20 09:30:00',
  '2025-11-20 09:30:00'
);
```

## Business Logic

### Appointment Duration
- **Standard**: 60 minutes (1 hour)
- **Initial Consultation**: 90 minutes
- **Follow-up**: 30 minutes
- **Emergency**: 15 minutes

Calculated as: `scheduled_end - scheduled_start`

### Booking Rules
1. **Future Only**: Cannot book appointments in the past
2. **Working Hours**: Must fall within doctor's availability
3. **No Overlap**: Doctor cannot have overlapping appointments
4. **Buffer Time**: 15-minute gap between appointments
5. **Lead Time**: Minimum 1 hour before appointment start
6. **Max Advance**: Can book up to 90 days in advance

### Validation Logic
```typescript
async function validateAppointment(data: AppointmentData) {
  // Check doctor availability
  const dayOfWeek = data.scheduledStart.toLocaleDateString('en-US', { 
    weekday: 'long' 
  }).toLowerCase();
  
  const doctor = await prisma.doctor.findUnique({
    where: { id: data.doctorId }
  });
  
  const availability = doctor.availability[dayOfWeek] || [];
  const isWithinHours = availability.some(slot => 
    isTimeInRange(data.scheduledStart, slot.start, slot.end)
  );
  
  if (!isWithinHours) {
    throw new Error('Appointment outside doctor working hours');
  }
  
  // Check for overlapping appointments
  const overlapping = await prisma.appointment.findFirst({
    where: {
      doctorId: data.doctorId,
      status: 'SCHEDULED',
      OR: [
        {
          scheduledStart: { lte: data.scheduledStart },
          scheduledEnd: { gt: data.scheduledStart }
        },
        {
          scheduledStart: { lt: data.scheduledEnd },
          scheduledEnd: { gte: data.scheduledEnd }
        }
      ]
    }
  });
  
  if (overlapping) {
    throw new Error('Time slot already booked');
  }
}
```

### Auto-Cancellation
```typescript
// Cron job runs daily at midnight
async function autoMarkNoShows() {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  
  await prisma.appointment.updateMany({
    where: {
      status: 'SCHEDULED',
      scheduledStart: { lt: yesterday }
    },
    data: { status: 'NO_SHOW' }
  });
}
```

## Common Queries

### Get Upcoming Appointments for Patient
```typescript
const appointments = await prisma.appointment.findMany({
  where: {
    patientId: patientId,
    scheduledStart: { gte: new Date() },
    status: 'SCHEDULED'
  },
  include: {
    doctor: {
      select: {
        firstName: true,
        lastName: true,
        specialization: true
      }
    }
  },
  orderBy: { scheduledStart: 'asc' }
});
```

### Get Doctor's Schedule for Today
```typescript
const today = new Date();
today.setHours(0, 0, 0, 0);
const tomorrow = new Date(today);
tomorrow.setDate(tomorrow.getDate() + 1);

const schedule = await prisma.appointment.findMany({
  where: {
    doctorId: doctorId,
    scheduledStart: { gte: today, lt: tomorrow }
  },
  include: {
    patient: {
      select: {
        firstName: true,
        lastName: true,
        phone: true
      }
    }
  },
  orderBy: { scheduledStart: 'asc' }
});
```

### Cancel Appointment
```typescript
await prisma.appointment.update({
  where: { id: appointmentId },
  data: { 
    status: 'CANCELLED',
    notes: 'Cancelled by patient - rescheduling required'
  }
});

// Send cancellation notification (email/SMS)
await sendCancellationNotification(appointmentId);
```

### Mark Appointment Complete
```typescript
await prisma.appointment.update({
  where: { id: appointmentId },
  data: {
    status: 'COMPLETED',
    notes: doctorNotes
  }
});
```

### Get No-Show Rate
```typescript
const stats = await prisma.appointment.groupBy({
  by: ['status'],
  where: {
    createdAt: {
      gte: startDate,
      lte: endDate
    }
  },
  _count: true
});

const totalAppointments = stats.reduce((sum, s) => sum + s._count, 0);
const noShows = stats.find(s => s.status === 'NO_SHOW')?._count || 0;
const noShowRate = (noShows / totalAppointments) * 100;
```

## Reporting & Analytics

### Daily Appointment Summary
```sql
SELECT 
  DATE(scheduled_start) as appointment_date,
  status,
  COUNT(*) as count
FROM appointments
WHERE scheduled_start >= DATE_SUB(NOW(), INTERVAL 7 DAY)
GROUP BY DATE(scheduled_start), status
ORDER BY appointment_date DESC, status;
```

### Doctor Utilization
```sql
SELECT 
  d.first_name,
  d.last_name,
  d.specialization,
  COUNT(a.id) as total_appointments,
  SUM(CASE WHEN a.status = 'COMPLETED' THEN 1 ELSE 0 END) as completed,
  SUM(CASE WHEN a.status = 'NO_SHOW' THEN 1 ELSE 0 END) as no_shows
FROM doctors d
LEFT JOIN appointments a ON d.id = a.doctor_id
WHERE a.scheduled_start >= DATE_SUB(NOW(), INTERVAL 30 DAY)
GROUP BY d.id
ORDER BY total_appointments DESC;
```

### Peak Hours Analysis
```sql
SELECT 
  HOUR(scheduled_start) as hour,
  COUNT(*) as appointment_count
FROM appointments
WHERE scheduled_start >= DATE_SUB(NOW(), INTERVAL 30 DAY)
GROUP BY HOUR(scheduled_start)
ORDER BY appointment_count DESC;
```

## Notifications & Reminders

### Reminder Schedule
- **24 hours before**: Email + SMS reminder
- **2 hours before**: SMS reminder only
- **Post-appointment**: Feedback survey email

### Implementation
```typescript
// Cron job runs every hour
async function sendReminders() {
  const in24Hours = new Date();
  in24Hours.setHours(in24Hours.getHours() + 24);
  
  const appointments = await prisma.appointment.findMany({
    where: {
      status: 'SCHEDULED',
      scheduledStart: {
        gte: new Date(),
        lte: in24Hours
      }
    },
    include: { patient: { include: { user: true } }, doctor: true }
  });
  
  for (const appt of appointments) {
    await sendReminderEmail(appt.patient.user.email, {
      doctorName: `Dr. ${appt.doctor.lastName}`,
      dateTime: appt.scheduledStart,
      reason: appt.reason
    });
  }
}
```

## Performance Optimization

### Index Usage
- **Doctor Schedule**: `(doctor_id, scheduled_start)` compound index enables fast daily schedule queries
- **Patient History**: `patient_id` index for quick appointment history retrieval
- **Date Range Queries**: Consider partitioning by year if table exceeds 1M rows

### Query Tips
```typescript
// ✅ GOOD - Uses compound index
prisma.appointment.findMany({
  where: {
    doctorId: 'doctor-123',
    scheduledStart: { gte: today, lt: tomorrow }
  }
});

// ❌ BAD - Doesn't use index efficiently
prisma.appointment.findMany({
  where: {
    scheduledStart: { gte: today, lt: tomorrow },
    doctor: { specialization: 'Cardiology' }
  }
});
```

## Constraints & Validations

### Database Level
- ✅ Foreign key to patients (CASCADE delete)
- ✅ Foreign key to doctors (CASCADE delete)
- ✅ Foreign key to users (creator tracking)
- ✅ `scheduled_end` > `scheduled_start` (check constraint recommended)

### Application Level
- ✅ Start time in future
- ✅ Duration between 15-180 minutes
- ✅ Within doctor's working hours
- ✅ No overlapping appointments
- ✅ Patient limit: 10 active appointments
- ✅ Reason: 10-500 characters

---

**Related Tables**: [Patients](./PATIENTS.md) | [Doctors](./DOCTORS.md) | [Prescriptions](./PRESCRIPTIONS.md) | [Users](./USERS.md)

**Last Updated**: November 24, 2025
