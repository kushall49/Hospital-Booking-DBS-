# 💊 Prescriptions Table Documentation

## Overview
The `prescriptions` table stores electronic prescription records issued by doctors during or after appointments. Each prescription contains metadata and links to individual medication items.

## Table Structure

```sql
CREATE TABLE `prescriptions` (
  `id` VARCHAR(36) PRIMARY KEY,
  `appointment_id` VARCHAR(36) NOT NULL,
  `patient_id` VARCHAR(36) NOT NULL,
  `doctor_id` VARCHAR(36) NOT NULL,
  `issued_at` DATETIME(3) DEFAULT CURRENT_TIMESTAMP(3),
  `notes` TEXT,
  `created_at` DATETIME(3) DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` DATETIME(3) ON UPDATE CURRENT_TIMESTAMP(3),
  FOREIGN KEY (`appointment_id`) REFERENCES `appointments`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`patient_id`) REFERENCES `patients`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`doctor_id`) REFERENCES `doctors`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```

## Column Details

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | VARCHAR(36) | PRIMARY KEY | UUID v4 for prescription |
| `appointment_id` | VARCHAR(36) | FK, NOT NULL | Links to appointment where prescribed |
| `patient_id` | VARCHAR(36) | FK, NOT NULL | Patient receiving prescription |
| `doctor_id` | VARCHAR(36) | FK, NOT NULL | Prescribing doctor |
| `issued_at` | DATETIME(3) | DEFAULT NOW | When prescription was issued |
| `notes` | TEXT | NULLABLE | Doctor's instructions/notes (up to 65KB) |
| `created_at` | DATETIME(3) | DEFAULT NOW | Record creation timestamp |
| `updated_at` | DATETIME(3) | AUTO UPDATE | Last modification time |

## Relationships

### Parent Tables
```
appointments (1) ──→ (N) prescriptions
patients (1) ──→ (N) prescriptions
doctors (1) ──→ (N) prescriptions
```

### Child Tables
```
prescriptions (1) ──→ (N) prescription_items
```

## Sample Data

```sql
INSERT INTO prescriptions VALUES (
  'rx-uuid-1',
  'appt-uuid-1',
  'patient-uuid-1',
  'doctor-uuid-1',
  '2025-11-25 11:00:00',
  'Take medications with food. Avoid alcohol. Return if symptoms worsen.',
  '2025-11-25 11:00:00',
  '2025-11-25 11:00:00'
);
```

## Business Logic

### Prescription Lifecycle

```
┌─────────────┐
│ APPOINTMENT │
│  COMPLETED  │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│   DOCTOR    │
│  CREATES RX │
└──────┬──────┘
       │
       ▼
┌─────────────┐      ┌──────────────┐
│PRESCRIPTION │─────►│ RX ITEMS     │
│   ISSUED    │      │ (Medications)│
└──────┬──────┘      └──────────────┘
       │
       ▼
┌─────────────┐
│  PATIENT    │
│ RECEIVES RX │
└─────────────┘
```

### Authorization Rules
- **Create**: Only doctor who conducted appointment
- **Read**: Patient, prescribing doctor, admin, pharmacist (future)
- **Update**: Only prescribing doctor within 24 hours of issue
- **Delete**: Admin only (soft delete preferred)

### Validation Rules
```typescript
async function validatePrescription(data: PrescriptionData) {
  // Check appointment exists and is completed
  const appointment = await prisma.appointment.findUnique({
    where: { id: data.appointmentId }
  });
  
  if (!appointment) {
    throw new Error('Appointment not found');
  }
  
  if (appointment.status !== 'COMPLETED') {
    throw new Error('Can only prescribe after appointment completion');
  }
  
  // Verify doctor is authorized
  if (appointment.doctorId !== data.doctorId) {
    throw new Error('Only attending doctor can prescribe');
  }
  
  // Check patient matches
  if (appointment.patientId !== data.patientId) {
    throw new Error('Patient ID mismatch');
  }
  
  // Must have at least one medication item
  if (!data.items || data.items.length === 0) {
    throw new Error('Prescription must contain at least one medication');
  }
}
```

## Common Queries

### Create Prescription with Items
```typescript
const prescription = await prisma.prescription.create({
  data: {
    appointmentId: appointmentId,
    patientId: patientId,
    doctorId: doctorId,
    notes: 'General instructions',
    items: {
      create: [
        {
          medicineName: 'Amoxicillin 500mg',
          dosage: '500mg',
          frequency: 'Three times daily',
          durationDays: 7
        },
        {
          medicineName: 'Ibuprofen 200mg',
          dosage: '200mg',
          frequency: 'As needed for pain',
          durationDays: 5
        }
      ]
    }
  },
  include: { items: true }
});
```

### Get Patient's Prescription History
```typescript
const prescriptions = await prisma.prescription.findMany({
  where: { patientId: patientId },
  include: {
    items: true,
    doctor: {
      select: {
        firstName: true,
        lastName: true,
        specialization: true
      }
    },
    appointment: {
      select: {
        scheduledStart: true,
        reason: true
      }
    }
  },
  orderBy: { issuedAt: 'desc' }
});
```

### Get Prescriptions for Appointment
```typescript
const prescriptions = await prisma.prescription.findMany({
  where: { appointmentId: appointmentId },
  include: { items: true }
});
```

### Get Doctor's Recent Prescriptions
```typescript
const recentRx = await prisma.prescription.findMany({
  where: {
    doctorId: doctorId,
    issuedAt: {
      gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) // Last 30 days
    }
  },
  include: {
    patient: {
      select: {
        firstName: true,
        lastName: true
      }
    },
    items: true
  },
  orderBy: { issuedAt: 'desc' }
});
```

## Reporting & Analytics

### Most Prescribed Medications
```sql
SELECT 
  pi.medicine_name,
  COUNT(*) as prescription_count,
  AVG(pi.duration_days) as avg_duration
FROM prescription_items pi
JOIN prescriptions p ON pi.prescription_id = p.id
WHERE p.issued_at >= DATE_SUB(NOW(), INTERVAL 90 DAY)
GROUP BY pi.medicine_name
ORDER BY prescription_count DESC
LIMIT 20;
```

### Doctor Prescription Patterns
```sql
SELECT 
  d.first_name,
  d.last_name,
  d.specialization,
  COUNT(DISTINCT p.id) as total_prescriptions,
  COUNT(pi.id) as total_medications,
  AVG(pi.duration_days) as avg_treatment_days
FROM doctors d
JOIN prescriptions p ON d.id = p.doctor_id
JOIN prescription_items pi ON p.id = pi.prescription_id
WHERE p.issued_at >= DATE_SUB(NOW(), INTERVAL 90 DAY)
GROUP BY d.id
ORDER BY total_prescriptions DESC;
```

### Patient Medication Adherence Tracking
```typescript
interface MedicationSchedule {
  prescriptionId: string;
  medication: string;
  startDate: Date;
  endDate: Date;
  frequency: string;
}

async function getActiveMedications(patientId: string): Promise<MedicationSchedule[]> {
  const prescriptions = await prisma.prescription.findMany({
    where: {
      patientId: patientId,
      issuedAt: {
        gte: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000) // Last 90 days
      }
    },
    include: { items: true }
  });
  
  const activeMeds: MedicationSchedule[] = [];
  
  for (const rx of prescriptions) {
    for (const item of rx.items) {
      const endDate = new Date(rx.issuedAt);
      endDate.setDate(endDate.getDate() + item.durationDays);
      
      if (endDate > new Date()) {
        activeMeds.push({
          prescriptionId: rx.id,
          medication: item.medicineName,
          startDate: rx.issuedAt,
          endDate: endDate,
          frequency: item.frequency
        });
      }
    }
  }
  
  return activeMeds;
}
```

## E-Prescription Integration

### Digital Signature
```typescript
interface DigitalSignature {
  doctorId: string;
  timestamp: Date;
  signature: string; // Encrypted hash
}

function generateSignature(prescription: Prescription): string {
  const data = JSON.stringify({
    prescriptionId: prescription.id,
    doctorId: prescription.doctorId,
    issuedAt: prescription.issuedAt
  });
  
  // Sign with doctor's private key
  return crypto.createSign('SHA256')
    .update(data)
    .sign(privateKey, 'hex');
}
```

### QR Code Generation
```typescript
async function generatePrescriptionQR(prescriptionId: string): Promise<string> {
  const prescription = await prisma.prescription.findUnique({
    where: { id: prescriptionId },
    include: { items: true, doctor: true, patient: true }
  });
  
  const qrData = {
    id: prescription.id,
    patient: prescription.patient.firstName + ' ' + prescription.patient.lastName,
    doctor: 'Dr. ' + prescription.doctor.lastName,
    issued: prescription.issuedAt,
    medications: prescription.items.map(item => ({
      name: item.medicineName,
      dosage: item.dosage,
      frequency: item.frequency,
      duration: item.durationDays
    }))
  };
  
  return QRCode.toDataURL(JSON.stringify(qrData));
}
```

## Compliance & Regulations

### DEA Schedule Tracking
For controlled substances, additional fields needed (future enhancement):
- `dea_schedule` (I-V)
- `dea_number` (Doctor's DEA registration)
- `quantity_prescribed`
- `refills_allowed`

### HIPAA Compliance
- **Encryption**: Prescription data encrypted at rest
- **Access Logs**: All reads logged in audit_logs
- **Minimum Necessary**: API returns only required fields
- **Patient Rights**: Patients can export prescription history

### Audit Trail
```typescript
// Log prescription access
await prisma.auditLog.create({
  data: {
    userId: currentUser.id,
    action: 'READ_PRESCRIPTION',
    resource: 'prescriptions',
    details: {
      prescriptionId: prescriptionId,
      patientId: prescription.patientId
    },
    ipAddress: req.ip,
    userAgent: req.headers['user-agent']
  }
});
```

## Print & Export

### Prescription Format (PDF)
```typescript
async function generatePrescriptionPDF(prescriptionId: string): Promise<Buffer> {
  const rx = await prisma.prescription.findUnique({
    where: { id: prescriptionId },
    include: {
      items: true,
      doctor: true,
      patient: true,
      appointment: true
    }
  });
  
  return generatePDF({
    template: 'prescription',
    data: {
      rxNumber: rx.id.substring(0, 8).toUpperCase(),
      date: rx.issuedAt,
      patient: {
        name: `${rx.patient.firstName} ${rx.patient.lastName}`,
        dob: rx.patient.dob,
        id: rx.patient.id.substring(0, 8).toUpperCase()
      },
      doctor: {
        name: `Dr. ${rx.doctor.firstName} ${rx.doctor.lastName}`,
        specialization: rx.doctor.specialization,
        license: rx.doctor.licenseNumber,
        phone: rx.doctor.phone
      },
      medications: rx.items,
      notes: rx.notes,
      signature: generateSignature(rx),
      qrCode: await generatePrescriptionQR(rx.id)
    }
  });
}
```

## Performance Notes

- **Average Row Size**: ~500 bytes (excluding TEXT fields)
- **Expected Growth**: ~500 prescriptions per month
- **Query Performance**: O(1) by ID, O(log n) by foreign keys
- **Optimization**: Consider partitioning by `issued_at` year

## Constraints & Validations

### Database Level
- ✅ Foreign keys with CASCADE delete
- ✅ `issued_at` defaults to current timestamp
- ✅ All required fields enforced

### Application Level
- ✅ Must have at least 1 medication item
- ✅ Appointment must be COMPLETED
- ✅ Doctor must be appointment attendee
- ✅ Notes: Max 5000 characters
- ✅ Cannot modify after 24 hours (admin override)

---

**Related Tables**: [Prescription Items](./PRESCRIPTION_ITEMS.md) | [Appointments](./APPOINTMENTS.md) | [Doctors](./DOCTORS.md) | [Patients](./PATIENTS.md)

**Last Updated**: November 24, 2025
