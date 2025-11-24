# Hospital Database Management System - Database Documentation

## 📊 Overview

This document provides comprehensive documentation for the Hospital Database Management System database structure, designed using MySQL 8.0 with Prisma ORM.

## 🎯 Database Purpose

The Hospital Database Management System is designed to manage:
- **User Authentication & Authorization** (Role-based access control)
- **Patient Records** (Demographics, medical history, emergency contacts)
- **Doctor Profiles** (Specializations, availability, licensing)
- **Appointment Scheduling** (Doctor-patient appointments with status tracking)
- **Prescription Management** (Electronic prescriptions with medication details)
- **Administrative Operations** (Receptionist management, audit logging)

## 🏗️ Database Architecture

### Technology Stack
- **Database Engine**: MySQL 8.0
- **ORM**: Prisma 5.9.1
- **Connection**: `mysql://localhost:3306/hospital_db`
- **Character Set**: UTF-8
- **Storage Engine**: InnoDB (default)

### Design Principles
1. **Referential Integrity**: All foreign keys enforce CASCADE deletes to maintain data consistency
2. **Normalization**: Database follows 3NF (Third Normal Form) to minimize redundancy
3. **Audit Trail**: Comprehensive logging of all user actions through AuditLog table
4. **Security**: Passwords hashed with bcrypt, sensitive data protected
5. **Performance**: Strategic indexes on frequently queried columns

## 📋 Database Statistics

- **Total Tables**: 8
- **Total Enums**: 4
- **Total Relationships**: 15
- **Total Indexes**: 5 (custom) + 8 (primary keys) + 7 (foreign keys)

## 🗂️ Table Structure Overview

| Table Name | Purpose | Row Count (Sample) |
|------------|---------|-------------------|
| `users` | Central authentication table for all system users | 10 |
| `patients` | Patient demographic and medical information | 5 |
| `doctors` | Doctor profiles with specialization and availability | 3 |
| `receptionists` | Receptionist staff information | 1 |
| `appointments` | Scheduled appointments between patients and doctors | 15+ |
| `prescriptions` | Electronic prescriptions issued during appointments | 10+ |
| `prescription_items` | Individual medications within prescriptions | 20+ |
| `audit_logs` | System-wide audit trail for compliance | 100+ |

## 🔗 Entity Relationship Diagram

```
┌─────────────────────────────────────────────────────────────────────────┐
│                           HOSPITAL DATABASE                             │
└─────────────────────────────────────────────────────────────────────────┘

┌──────────────┐
│    USERS     │ (Central Authentication Hub)
│──────────────│
│ PK id        │───┐
│ UK email     │   │
│    password  │   │
│    role      │   │
│    active    │   │
└──────────────┘   │
       │           │
       │ 1:1       │
       ├───────────┼──────────────────┐
       │           │                  │
       ▼           ▼                  ▼
┌──────────┐ ┌──────────┐    ┌──────────────┐
│ PATIENTS │ │ DOCTORS  │    │ RECEPTIONISTS│
│──────────│ │──────────│    │──────────────│
│ PK id    │ │ PK id    │    │ PK id        │
│ FK userId│ │ FK userId│    │ FK userId    │
│ firstName│ │ firstName│    │ firstName    │
│ lastName │ │ lastName │    │ lastName     │
│ dob      │ │ specializ│    │ phone        │
│ gender   │ │ license# │    └──────────────┘
│ bloodGrp │ │ phone    │
│ phone    │ │ availabil│
│ address  │ │ bio      │
│ emergency│ └──────────┘
└──────────┘      │
     │            │
     │            │
     │ 1:N    N:1 │
     │            │
     └────┬───────┘
          ▼
   ┌──────────────┐
   │ APPOINTMENTS │
   │──────────────│
   │ PK id        │──────┐
   │ FK patientId │      │
   │ FK doctorId  │      │
   │ FK createdBy │      │ 1:N
   │ scheduleStart│      │
   │ scheduleEnd  │      ▼
   │ status       │  ┌──────────────┐
   │ reason       │  │PRESCRIPTIONS │
   │ notes        │  │──────────────│
   └──────────────┘  │ PK id        │
          │          │ FK appointId │
          │          │ FK patientId │
   ┌──────┴──────┐   │ FK doctorId  │
   ▼             ▼   │ issuedAt     │
┌─────────┐  ┌──────┴──┐ notes   │
│AUDIT_LOG│  │         └──────────┘
│─────────│  │              │
│PK id    │  │              │ 1:N
│FK userId│  │              ▼
│action   │  │    ┌──────────────────┐
│resource │  │    │PRESCRIPTION_ITEMS│
│details  │  │    │──────────────────│
│ipAddress│  │    │ PK id            │
│userAgent│  │    │ FK prescriptionId│
└─────────┘  │    │ medicineName     │
             │    │ dosage           │
             │    │ frequency        │
             │    │ durationDays     │
             │    └──────────────────┘
             └────────────────────────┘
```

## 📊 Detailed Table Specifications

For detailed information about each table, see:
- [Users Table](./tables/USERS.md) - Authentication and user management
- [Patients Table](./tables/PATIENTS.md) - Patient demographics and medical info
- [Doctors Table](./tables/DOCTORS.md) - Doctor profiles and availability
- [Receptionists Table](./tables/RECEPTIONISTS.md) - Administrative staff
- [Appointments Table](./tables/APPOINTMENTS.md) - Appointment scheduling
- [Prescriptions Table](./tables/PRESCRIPTIONS.md) - Prescription management
- [Prescription Items Table](./tables/PRESCRIPTION_ITEMS.md) - Medication details
- [Audit Logs Table](./tables/AUDIT_LOGS.md) - System audit trail

## 🔐 Database Security

### Authentication
- Passwords stored with bcrypt hashing (10 salt rounds)
- JWT tokens for session management (15min access, 7 days refresh)

### Authorization
- Role-based access control (RBAC)
- Four roles: ADMIN, DOCTOR, PATIENT, RECEPTIONIST

### Audit Trail
- All user actions logged in `audit_logs` table
- Tracks: user, action, resource, timestamp, IP, user agent

## 🚀 Getting Started

### Prerequisites
- MySQL 8.0+
- Node.js 20+
- Prisma CLI

### Setup Instructions

1. **Install Dependencies**
```bash
cd backend
npm install
```

2. **Configure Environment**
```bash
# Create .env file
DATABASE_URL="mysql://root:password@localhost:3306/hospital_db"
```

3. **Run Migrations**
```bash
npx prisma migrate deploy
```

4. **Seed Database**
```bash
npx prisma db seed
```

5. **View Database**
```bash
npx prisma studio
```

## 📈 Performance Optimization

### Indexes
- **Primary Keys**: Automatic clustered index on all `id` columns (UUID)
- **Foreign Keys**: Automatic non-clustered indexes on all FK columns
- **Custom Indexes**: 
  - `appointments(doctorId, scheduledStart)` - Compound index for doctor schedules
  - `appointments(patientId)` - Patient appointment history
  - `audit_logs(userId)` - User activity tracking
  - `audit_logs(createdAt)` - Time-based log queries

### Query Optimization
- Use of Prisma's query optimization
- Efficient JOIN operations through ORM
- Selective field loading to minimize payload

## 🔄 Database Maintenance

### Backup Strategy
```bash
# Daily backup
mysqldump -u root -p hospital_db > backup_$(date +%Y%m%d).sql

# Restore
mysql -u root -p hospital_db < backup_20251124.sql
```

### Migration History
See [MIGRATIONS.md](./MIGRATIONS.md) for complete migration history.

## 📞 Support

For database-related questions or issues, contact the development team.

---

**Last Updated**: November 24, 2025
**Database Version**: 1.0.0
**Schema Version**: 20251124
