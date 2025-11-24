# 🏥 Patients Table Documentation

## Overview
The `patients` table stores comprehensive demographic and medical information for all registered patients in the hospital system. Each patient record is linked to a user account via a one-to-one relationship.

## Table Structure

```sql
CREATE TABLE `patients` (
  `id` VARCHAR(36) PRIMARY KEY,
  `user_id` VARCHAR(36) UNIQUE NOT NULL,
  `first_name` VARCHAR(191) NOT NULL,
  `last_name` VARCHAR(191) NOT NULL,
  `dob` DATETIME(3) NOT NULL,
  `gender` ENUM('MALE', 'FEMALE', 'OTHER') NOT NULL,
  `blood_group` ENUM('A_POSITIVE', 'A_NEGATIVE', 'B_POSITIVE', 'B_NEGATIVE', 
                     'AB_POSITIVE', 'AB_NEGATIVE', 'O_POSITIVE', 'O_NEGATIVE') NOT NULL,
  `phone` VARCHAR(191) NOT NULL,
  `address` VARCHAR(500),
  `emergency_contact` JSON NOT NULL,
  `created_at` DATETIME(3) DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` DATETIME(3) ON UPDATE CURRENT_TIMESTAMP(3),
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```

## Column Details

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | VARCHAR(36) | PRIMARY KEY | UUID v4 for patient record |
| `user_id` | VARCHAR(36) | UNIQUE, FK, NOT NULL | Links to users table (one-to-one) |
| `first_name` | VARCHAR(191) | NOT NULL | Patient's legal first name |
| `last_name` | VARCHAR(191) | NOT NULL | Patient's legal last name |
| `dob` | DATETIME(3) | NOT NULL | Date of birth (for age calculation) |
| `gender` | ENUM | NOT NULL | Biological gender/identity |
| `blood_group` | ENUM | NOT NULL | ABO blood type classification |
| `phone` | VARCHAR(191) | NOT NULL | Primary contact number |
| `address` | VARCHAR(500) | NULLABLE | Residential address |
| `emergency_contact` | JSON | NOT NULL | Emergency contact details (name, phone, relation) |
| `created_at` | DATETIME(3) | DEFAULT NOW | Registration timestamp |
| `updated_at` | DATETIME(3) | AUTO UPDATE | Last profile update |

## Relationships

### Parent Table
```
users (1) ──→ (1) patients
```
- **Cascade Delete**: Deleting user account removes patient record

### Child Tables (One-to-Many)
```
patients (1) ──→ (N) appointments
patients (1) ──→ (N) prescriptions
```

## Enum Values

### Gender Enum
| Value | Description |
|-------|-------------|
| `MALE` | Male patient |
| `FEMALE` | Female patient |
| `OTHER` | Non-binary or prefer not to say |

### Blood Group Enum
| Value | Description | Prevalence |
|-------|-------------|------------|
| `O_POSITIVE` | O+ | 37% (most common) |
| `O_NEGATIVE` | O- | 7% (universal donor) |
| `A_POSITIVE` | A+ | 36% |
| `A_NEGATIVE` | A- | 6% |
| `B_POSITIVE` | B+ | 8% |
| `B_NEGATIVE` | B- | 2% |
| `AB_POSITIVE` | AB+ | 3% (universal recipient) |
| `AB_NEGATIVE` | AB- | 1% (rarest) |

## JSON Schema - Emergency Contact

```json
{
  "name": "string (required)",
  "phone": "string (required)",
  "relation": "string (required)",
  "address": "string (optional)"
}
```

### Example
```json
{
  "name": "Jane Doe",
  "phone": "+1234567890",
  "relation": "Spouse",
  "address": "123 Main St, City, State 12345"
}
```

## Indexes

| Index Name | Type | Columns | Purpose |
|------------|------|---------|---------|
| PRIMARY | Clustered | `id` | Fast lookups by patient ID |
| `patients_user_id_key` | Unique | `user_id` | Enforce 1:1 with users, fast joins |

## Sample Data

```sql
INSERT INTO patients VALUES (
  'patient-uuid-1',
  'user-uuid-1', -- Links to users.id
  'John',
  'Doe',
  '1990-05-15 00:00:00',
  'MALE',
  'O_POSITIVE',
  '+1234567890',
  '123 Medical Ave, Health City, HC 12345',
  '{"name":"Jane Doe","phone":"+0987654321","relation":"Spouse"}',
  '2025-01-01 10:00:00',
  '2025-01-01 10:00:00'
);
```

## Business Logic

### Age Calculation
```typescript
const calculateAge = (dob: Date): number => {
  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const monthDiff = today.getMonth() - dob.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
    age--;
  }
  return age;
};
```

### Data Privacy (HIPAA Compliance)
- **PHI (Protected Health Information)**: Name, DOB, phone, address
- **Access Control**: Only authorized personnel can view full records
- **Audit Logging**: All accesses logged in `audit_logs` table
- **Encryption**: Data encrypted at rest (MySQL TDE) and in transit (TLS)

### Validation Rules
- **Phone**: Must match international format (E.164)
- **DOB**: Cannot be in the future, minimum age 0 (newborns)
- **Emergency Contact**: Must have valid phone number
- **Address**: Optional, but recommended for billing

## Common Queries

### Get Patient with User Account
```typescript
const patient = await prisma.patient.findUnique({
  where: { id: patientId },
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

### Search Patients by Name
```typescript
const patients = await prisma.patient.findMany({
  where: {
    OR: [
      { firstName: { contains: searchTerm, mode: 'insensitive' } },
      { lastName: { contains: searchTerm, mode: 'insensitive' } }
    ]
  },
  orderBy: { lastName: 'asc' }
});
```

### Get Patient Medical History
```typescript
const history = await prisma.patient.findUnique({
  where: { id: patientId },
  include: {
    appointments: {
      include: { doctor: true },
      orderBy: { scheduledStart: 'desc' }
    },
    prescriptions: {
      include: { items: true },
      orderBy: { issuedAt: 'desc' }
    }
  }
});
```

### Update Emergency Contact
```typescript
await prisma.patient.update({
  where: { id: patientId },
  data: {
    emergencyContact: {
      name: "New Contact",
      phone: "+1122334455",
      relation: "Sibling"
    }
  }
});
```

## Constraints & Validations

### Database Level
- ✅ `user_id` must reference valid user
- ✅ CASCADE delete when user deleted
- ✅ Unique `user_id` enforces 1:1 relationship
- ✅ `emergency_contact` must be valid JSON

### Application Level
- ✅ Name: 2-50 characters, letters only
- ✅ Phone: Valid E.164 format
- ✅ DOB: Valid date, not in future
- ✅ Emergency contact: Required fields present

## Statistics & Analytics

### Patient Demographics Query
```typescript
const demographics = await prisma.patient.groupBy({
  by: ['gender', 'bloodGroup'],
  _count: true
});
```

### Age Distribution
```typescript
const patients = await prisma.patient.findMany({
  select: { dob: true }
});

const ageGroups = {
  '0-18': 0,
  '19-35': 0,
  '36-50': 0,
  '51-65': 0,
  '65+': 0
};

patients.forEach(p => {
  const age = calculateAge(p.dob);
  if (age <= 18) ageGroups['0-18']++;
  else if (age <= 35) ageGroups['19-35']++;
  else if (age <= 50) ageGroups['36-50']++;
  else if (age <= 65) ageGroups['51-65']++;
  else ageGroups['65+']++;
});
```

## Performance Notes

- **Average Row Size**: ~600 bytes (including JSON)
- **Index Size**: ~60 bytes per row
- **Expected Growth**: ~200 new patients per month
- **Query Performance**: 
  - By ID: O(1)
  - By name: O(log n) with full-text index (future enhancement)

## Data Migration Checklist

When migrating patient data:
- [ ] Validate all phone numbers
- [ ] Parse and normalize addresses
- [ ] Convert DOB to ISO 8601 format
- [ ] Structure emergency contacts as JSON
- [ ] Map legacy gender codes to enum
- [ ] Verify blood group compatibility
- [ ] Create corresponding user accounts
- [ ] Test cascade delete behavior

## GDPR Compliance

### Right to Access
Patients can request full data export via API endpoint `/api/v1/patients/{id}/export`

### Right to Erasure
Deleting user account triggers CASCADE delete of patient record

### Data Portability
Export format: JSON with schema version for interoperability

---

**Related Tables**: [Users](./USERS.md) | [Appointments](./APPOINTMENTS.md) | [Prescriptions](./PRESCRIPTIONS.md)

**Last Updated**: November 24, 2025
