# 👨‍💼 Receptionists Table Documentation

## Overview
The `receptionists` table stores profile information for hospital front desk staff who handle patient registration, appointment scheduling, and administrative tasks.

## Table Structure

```sql
CREATE TABLE `receptionists` (
  `id` VARCHAR(36) PRIMARY KEY,
  `user_id` VARCHAR(36) UNIQUE NOT NULL,
  `first_name` VARCHAR(191) NOT NULL,
  `last_name` VARCHAR(191) NOT NULL,
  `phone` VARCHAR(191) NOT NULL,
  `created_at` DATETIME(3) DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` DATETIME(3) ON UPDATE CURRENT_TIMESTAMP(3),
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```

## Column Details

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | VARCHAR(36) | PRIMARY KEY | UUID v4 for receptionist record |
| `user_id` | VARCHAR(36) | UNIQUE, FK, NOT NULL | Links to users table (one-to-one) |
| `first_name` | VARCHAR(191) | NOT NULL | Receptionist's first name |
| `last_name` | VARCHAR(191) | NOT NULL | Receptionist's last name |
| `phone` | VARCHAR(191) | NOT NULL | Contact number for internal communication |
| `created_at` | DATETIME(3) | DEFAULT NOW | Employment start date |
| `updated_at` | DATETIME(3) | AUTO UPDATE | Last profile update |

## Relationships

### Parent Table
```
users (1) ──→ (1) receptionists
```
- **Cascade Delete**: Deleting user account removes receptionist record

### Permissions
Receptionists have access to:
- ✅ Create/update patient records
- ✅ Schedule/cancel appointments
- ✅ View doctor schedules
- ✅ Generate reports
- ❌ Create prescriptions (doctors only)
- ❌ Modify medical records (read-only)
- ❌ User management (admin only)

## Sample Data

```sql
INSERT INTO receptionists VALUES (
  'receptionist-uuid-1',
  'user-uuid-1',
  'Sarah',
  'Johnson',
  '+1234567890',
  '2025-01-01 09:00:00',
  '2025-01-01 09:00:00'
);

INSERT INTO receptionists VALUES (
  'receptionist-uuid-2',
  'user-uuid-2',
  'Michael',
  'Davis',
  '+1987654321',
  '2025-02-15 09:00:00',
  '2025-02-15 09:00:00'
);
```

## Role Responsibilities

### Primary Functions
1. **Patient Registration**
   - Create new patient accounts
   - Update patient demographics
   - Verify insurance information

2. **Appointment Management**
   - Schedule appointments
   - Confirm upcoming appointments
   - Handle cancellations/rescheduling
   - Manage walk-in patients

3. **Administrative Tasks**
   - Answer phone calls
   - Check-in patients
   - Manage waiting room
   - Handle billing inquiries

4. **Communication Hub**
   - Relay messages between patients and doctors
   - Coordinate with pharmacy
   - Handle emergency situations

## Common Queries

### Get Receptionist with User Account
```typescript
const receptionist = await prisma.receptionist.findUnique({
  where: { id: receptionistId },
  include: {
    user: {
      select: {
        email: true,
        active: true
      }
    }
  }
});
```

### Get All Active Receptionists
```typescript
const activeReceptionists = await prisma.receptionist.findMany({
  where: {
    user: { active: true }
  },
  orderBy: { lastName: 'asc' }
});
```

### Track Appointments Created by Receptionist
```typescript
const appointmentsScheduled = await prisma.appointment.count({
  where: {
    createdBy: receptionistUserId,
    createdAt: {
      gte: startDate,
      lte: endDate
    }
  }
});
```

## Performance Metrics

### Key Performance Indicators (KPIs)
```typescript
interface ReceptionistMetrics {
  appointmentsScheduled: number;
  patientsRegistered: number;
  averageCheckInTime: number; // minutes
  callsHandled: number;
  noShowRate: number; // percentage
}

async function getReceptionistMetrics(
  receptionistUserId: string,
  startDate: Date,
  endDate: Date
): Promise<ReceptionistMetrics> {
  const appointments = await prisma.appointment.findMany({
    where: {
      createdBy: receptionistUserId,
      createdAt: { gte: startDate, lte: endDate }
    }
  });
  
  const noShows = appointments.filter(a => a.status === 'NO_SHOW').length;
  
  return {
    appointmentsScheduled: appointments.length,
    patientsRegistered: await getPatientsRegistered(receptionistUserId, startDate, endDate),
    averageCheckInTime: await getAverageCheckInTime(receptionistUserId, startDate, endDate),
    callsHandled: await getCallsHandled(receptionistUserId, startDate, endDate),
    noShowRate: (noShows / appointments.length) * 100
  };
}
```

## Access Control

### Authorization Matrix
| Action | Receptionist | Doctor | Patient | Admin |
|--------|--------------|--------|---------|-------|
| View all patients | ✅ | ✅ | ❌ | ✅ |
| Create patient | ✅ | ❌ | ❌ | ✅ |
| Update patient | ✅ | ✅ | ❌ (own only) | ✅ |
| Schedule appointment | ✅ | ✅ | ✅ (own only) | ✅ |
| Cancel appointment | ✅ | ✅ | ✅ (own only) | ✅ |
| Create prescription | ❌ | ✅ | ❌ | ❌ |
| View prescriptions | ❌ | ✅ | ✅ (own only) | ✅ |
| User management | ❌ | ❌ | ❌ | ✅ |

### Middleware Implementation
```typescript
function checkReceptionistAccess(req: Request, res: Response, next: NextFunction) {
  const user = req.user; // From JWT
  
  if (user.role !== 'RECEPTIONIST' && user.role !== 'ADMIN') {
    return res.status(403).json({ 
      error: 'Forbidden: Receptionist access required' 
    });
  }
  
  next();
}

// Apply to routes
router.post('/patients', 
  authenticate, 
  checkReceptionistAccess, 
  createPatient
);
```

## Workflow Examples

### Patient Check-In Process
```typescript
async function checkInPatient(
  appointmentId: string,
  receptionistId: string
): Promise<void> {
  // 1. Verify appointment exists
  const appointment = await prisma.appointment.findUnique({
    where: { id: appointmentId },
    include: { patient: true, doctor: true }
  });
  
  if (!appointment) {
    throw new Error('Appointment not found');
  }
  
  // 2. Update appointment status (could add CHECK_IN status)
  await prisma.appointment.update({
    where: { id: appointmentId },
    data: { 
      notes: 'Patient checked in at ' + new Date().toISOString()
    }
  });
  
  // 3. Log action
  await prisma.auditLog.create({
    data: {
      userId: receptionistId,
      action: 'PATIENT_CHECK_IN',
      resource: 'appointments',
      details: {
        appointmentId: appointmentId,
        patientId: appointment.patientId
      }
    }
  });
  
  // 4. Notify doctor (via WebSocket or notification system)
  await notifyDoctor(appointment.doctorId, {
    message: `Patient ${appointment.patient.firstName} ${appointment.patient.lastName} has checked in`,
    appointmentId: appointmentId
  });
}
```

### Appointment Scheduling Workflow
```typescript
async function scheduleAppointmentAsReceptionist(
  data: {
    patientId: string;
    doctorId: string;
    scheduledStart: Date;
    scheduledEnd: Date;
    reason: string;
  },
  receptionistUserId: string
): Promise<Appointment> {
  // 1. Validate slot availability
  await validateAppointmentSlot(data.doctorId, data.scheduledStart, data.scheduledEnd);
  
  // 2. Create appointment
  const appointment = await prisma.appointment.create({
    data: {
      patientId: data.patientId,
      doctorId: data.doctorId,
      scheduledStart: data.scheduledStart,
      scheduledEnd: data.scheduledEnd,
      reason: data.reason,
      status: 'SCHEDULED',
      createdBy: receptionistUserId
    },
    include: {
      patient: true,
      doctor: true
    }
  });
  
  // 3. Send confirmation notifications
  await sendAppointmentConfirmation(appointment);
  
  // 4. Log action
  await prisma.auditLog.create({
    data: {
      userId: receptionistUserId,
      action: 'CREATE_APPOINTMENT',
      resource: 'appointments',
      details: {
        appointmentId: appointment.id,
        patientId: data.patientId,
        doctorId: data.doctorId
      }
    }
  });
  
  return appointment;
}
```

## Reporting & Analytics

### Receptionist Performance Report
```sql
-- Appointments scheduled per receptionist (last 30 days)
SELECT 
  r.first_name,
  r.last_name,
  COUNT(a.id) as appointments_scheduled,
  COUNT(CASE WHEN a.status = 'COMPLETED' THEN 1 END) as completed,
  COUNT(CASE WHEN a.status = 'CANCELLED' THEN 1 END) as cancelled,
  COUNT(CASE WHEN a.status = 'NO_SHOW' THEN 1 END) as no_shows,
  ROUND(COUNT(CASE WHEN a.status = 'NO_SHOW' THEN 1 END) * 100.0 / COUNT(a.id), 2) as no_show_rate
FROM receptionists r
JOIN users u ON r.user_id = u.id
LEFT JOIN appointments a ON u.id = a.created_by 
  AND a.created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)
GROUP BY r.id
ORDER BY appointments_scheduled DESC;
```

### Workload Distribution
```typescript
async function getReceptionistWorkload(): Promise<WorkloadReport[]> {
  const receptionists = await prisma.receptionist.findMany({
    include: {
      user: {
        include: {
          appointments: {
            where: {
              createdAt: {
                gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
              }
            }
          }
        }
      }
    }
  });
  
  return receptionists.map(r => ({
    name: `${r.firstName} ${r.lastName}`,
    appointmentsScheduled: r.user.appointments.length,
    averagePerDay: r.user.appointments.length / 30
  }));
}
```

## Training & Onboarding

### New Receptionist Checklist
- [ ] Create user account with RECEPTIONIST role
- [ ] Setup employee record in receptionists table
- [ ] Provide login credentials
- [ ] Training on patient registration system
- [ ] Training on appointment scheduling
- [ ] Emergency procedures training
- [ ] HIPAA compliance training
- [ ] Phone system setup
- [ ] Access to scheduling calendars
- [ ] Introduction to medical staff

## Constraints & Validations

### Database Level
- ✅ Foreign key to users (CASCADE delete)
- ✅ Unique user_id (one receptionist per user)
- ✅ All required fields enforced

### Application Level
- ✅ Name: 2-50 characters
- ✅ Phone: Valid E.164 format
- ✅ User must have role='RECEPTIONIST'

## Performance Notes

- **Average Row Size**: ~200 bytes
- **Expected Growth**: ~2 new receptionists per year
- **Query Performance**: O(1) by ID or user_id
- **Small Table**: Typically 5-20 rows in most hospitals

---

**Related Tables**: [Users](./USERS.md) | [Appointments](./APPOINTMENTS.md) | [Patients](./PATIENTS.md)

**Last Updated**: November 24, 2025
