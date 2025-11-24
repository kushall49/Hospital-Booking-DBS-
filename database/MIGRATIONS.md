# Database Migrations History

## Overview
This document tracks all database schema changes and migrations applied to the Hospital Database Management System.

## Migration Strategy

### Tools Used
- **Prisma Migrate**: Declarative schema migrations
- **Migration Files**: Located in `backend/prisma/migrations/`
- **Version Control**: All migrations tracked in Git

### Migration Workflow
```bash
# 1. Modify schema
vim backend/prisma/schema.prisma

# 2. Create migration
npx prisma migrate dev --name descriptive_migration_name

# 3. Apply to production
npx prisma migrate deploy

# 4. Verify
npx prisma migrate status
```

## Migration Timeline

### Initial Schema (v1.0.0) - January 1, 2025

**Migration**: `20250101000000_init`

Created initial database structure with 8 tables:
- ✅ `users` - Base authentication table
- ✅ `patients` - Patient demographic data
- ✅ `doctors` - Doctor profiles
- ✅ `receptionists` - Receptionist profiles
- ✅ `appointments` - Appointment scheduling
- ✅ `prescriptions` - Prescription records
- ✅ `prescription_items` - Individual medications
- ✅ `audit_logs` - System audit trail

**SQL Summary**:
```sql
-- 8 tables created
-- 4 enums defined (Role, Gender, BloodGroup, AppointmentStatus)
-- 15 foreign key relationships
-- 5 custom indexes
-- 8 primary keys (UUID)
```

### PostgreSQL to MySQL Migration - November 24, 2025

**Migration**: `20251124000000_postgres_to_mysql`

Converted database from PostgreSQL to MySQL 8.0:

**Changes**:
- 🔄 Provider changed: `postgresql` → `mysql`
- ❌ Removed 36 `@db.Uuid` annotations (MySQL uses VARCHAR(36))
- ✅ Added `@db.Text` for large text fields (bio, reason, notes)
- ✅ Verified enum compatibility
- ✅ Updated connection string format

**Breaking Changes**:
- UUID storage changed from native UUID type to VARCHAR(36)
- TEXT fields explicitly marked with @db.Text
- Case sensitivity changes (MySQL is case-insensitive on Windows/macOS by default)

**Rollback Procedure**:
```bash
# Not recommended - data migration required
# 1. Export data from MySQL
mysqldump -u root -p hospital_db > mysql_backup.sql

# 2. Convert SQL to PostgreSQL format
# 3. Revert schema.prisma
# 4. Import to PostgreSQL
```

## Seed Data

### Initial Seed (v1.0.0)

**Script**: `backend/prisma/seed.ts`

Creates demo data:
- 1 Admin user (admin@hospital.com / Admin@123)
- 1 Receptionist (receptionist@hospital.com / Receptionist@123)
- 3 Doctors (Cardiology, Pediatrics, Orthopedics)
- 5 Patients (varied demographics and blood types)

**Run Seed**:
```bash
cd backend
npx prisma db seed
```

## Pending Migrations (Future)

### Planned Schema Changes

#### 1. Add Pharmacist Role (v1.1.0)
```prisma
enum Role {
  ADMIN
  DOCTOR
  PATIENT
  RECEPTIONIST
  PHARMACIST  // NEW
}

model Pharmacist {
  id            String   @id @default(uuid())
  userId        String   @unique @map("user_id")
  firstName     String   @map("first_name")
  lastName      String   @map("last_name")
  licenseNumber String   @unique @map("license_number")
  phone         String
  
  user User @relation(fields: [userId], references: [id])
  
  @@map("pharmacists")
}
```

#### 2. Add Prescription Fulfillment Tracking (v1.2.0)
```prisma
model PrescriptionFulfillment {
  id             String   @id @default(uuid())
  prescriptionId String   @map("prescription_id")
  pharmacistId   String   @map("pharmacist_id")
  fulfilledAt    DateTime @default(now()) @map("fulfilled_at")
  pharmacy       String   // Pharmacy name/location
  notes          String?  @db.Text
  
  prescription Prescription @relation(fields: [prescriptionId], references: [id])
  pharmacist   Pharmacist   @relation(fields: [pharmacistId], references: [id])
  
  @@map("prescription_fulfillments")
}
```

#### 3. Add Patient Allergies (v1.3.0)
```prisma
model PatientAllergy {
  id        String   @id @default(uuid())
  patientId String   @map("patient_id")
  allergen  String   // Drug name or substance
  severity  AllergySeverity
  notes     String?  @db.Text
  createdAt DateTime @default(now()) @map("created_at")
  
  patient Patient @relation(fields: [patientId], references: [id])
  
  @@map("patient_allergies")
}

enum AllergySeverity {
  MILD
  MODERATE
  SEVERE
  LIFE_THREATENING
}
```

#### 4. Add Medical History (v1.4.0)
```prisma
model MedicalHistory {
  id        String   @id @default(uuid())
  patientId String   @map("patient_id")
  condition String   // Diagnosis or condition
  diagnosedAt DateTime? @map("diagnosed_at")
  status    ConditionStatus
  notes     String?  @db.Text
  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")
  
  patient Patient @relation(fields: [patientId], references: [id])
  
  @@map("medical_history")
}

enum ConditionStatus {
  ACTIVE
  RESOLVED
  CHRONIC
  MONITORING
}
```

#### 5. Add Billing Module (v2.0.0)
```prisma
model Invoice {
  id            String   @id @default(uuid())
  patientId     String   @map("patient_id")
  appointmentId String?  @map("appointment_id")
  amount        Decimal  @db.Decimal(10, 2)
  status        InvoiceStatus
  dueDate       DateTime @map("due_date")
  paidAt        DateTime? @map("paid_at")
  createdAt     DateTime @default(now()) @map("created_at")
  
  patient     Patient      @relation(fields: [patientId], references: [id])
  appointment Appointment? @relation(fields: [appointmentId], references: [id])
  items       InvoiceItem[]
  
  @@map("invoices")
}

enum InvoiceStatus {
  DRAFT
  SENT
  PAID
  OVERDUE
  CANCELLED
}
```

## Migration Best Practices

### 1. Always Backup Before Migration
```bash
# MySQL backup
mysqldump -u root -p hospital_db > backup_$(date +%Y%m%d_%H%M%S).sql

# Restore if needed
mysql -u root -p hospital_db < backup_20251124_120000.sql
```

### 2. Test Migrations in Development First
```bash
# Development
DATABASE_URL="mysql://root:password@localhost:3306/hospital_db_dev"
npx prisma migrate dev

# After testing, deploy to production
DATABASE_URL="mysql://root:password@prod-server:3306/hospital_db"
npx prisma migrate deploy
```

### 3. Handle Data Migrations Separately
For complex data transformations:
```typescript
// migration-scripts/transform_phone_numbers.ts
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const patients = await prisma.patient.findMany();
  
  for (const patient of patients) {
    // Transform phone format
    const normalized = normalizePhoneNumber(patient.phone);
    
    await prisma.patient.update({
      where: { id: patient.id },
      data: { phone: normalized }
    });
  }
}

main();
```

### 4. Document Breaking Changes
Every migration with breaking changes must include:
- Clear description of what changed
- Impact assessment (which features affected)
- Rollback procedure
- Updated API documentation

### 5. Use Descriptive Migration Names
```bash
# ❌ BAD
npx prisma migrate dev --name update

# ✅ GOOD
npx prisma migrate dev --name add_patient_allergies_table
npx prisma migrate dev --name change_appointment_status_enum
npx prisma migrate dev --name add_index_to_appointments_doctor_date
```

## Troubleshooting

### Failed Migration
```bash
# Check status
npx prisma migrate status

# Resolve migration
npx prisma migrate resolve --applied "20250101000000_failed_migration"

# Or rollback (if supported)
npx prisma migrate resolve --rolled-back "20250101000000_failed_migration"
```

### Schema Drift
```bash
# Detect drift
npx prisma migrate diff \
  --from-schema-datamodel prisma/schema.prisma \
  --to-schema-datasource DATABASE_URL

# Reset database (DESTRUCTIVE - development only)
npx prisma migrate reset
```

### Foreign Key Constraint Errors
```sql
-- Check foreign key constraints
SELECT 
  TABLE_NAME, 
  CONSTRAINT_NAME, 
  REFERENCED_TABLE_NAME
FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE
WHERE TABLE_SCHEMA = 'hospital_db'
  AND REFERENCED_TABLE_NAME IS NOT NULL;

-- Temporarily disable FK checks (careful!)
SET FOREIGN_KEY_CHECKS = 0;
-- Perform operation
SET FOREIGN_KEY_CHECKS = 1;
```

## Version Control

### Git Workflow
```bash
# Always commit migrations
git add prisma/migrations/
git add prisma/schema.prisma
git commit -m "migration: add patient allergies table"
git push
```

### Migration Files
Each migration creates:
- `migration.sql` - SQL commands to execute
- `migration_lock.toml` - Lock file (don't modify)

Example structure:
```
prisma/migrations/
├── 20250101000000_init/
│   └── migration.sql
├── 20251124000000_postgres_to_mysql/
│   └── migration.sql
└── migration_lock.toml
```

## Performance Impact

### Monitor Migration Duration
```bash
# Time migration
time npx prisma migrate deploy

# Check slow queries after migration
# Use MySQL slow query log
```

### Index Creation
Large indexes can take time. Consider:
- Running during low-traffic periods
- Using `ALGORITHM=INPLACE` when possible
- Monitoring table locks

---

**Last Updated**: November 24, 2025
**Current Schema Version**: v1.0.0 (MySQL)
