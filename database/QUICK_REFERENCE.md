# Database Quick Reference Guide

## 🔍 Quick Access

### Connection String
```bash
mysql://root:password@localhost:3306/hospital_db
```

### Prisma Commands
```bash
# View database in browser
npx prisma studio

# Create migration
npx prisma migrate dev --name migration_name

# Apply migrations
npx prisma migrate deploy

# Seed database
npx prisma db seed

# Reset database (DEV ONLY!)
npx prisma migrate reset
```

---

## 📊 Tables At A Glance

| Table | Primary Key | Foreign Keys | Purpose |
|-------|-------------|--------------|---------|
| users | id (UUID) | - | Authentication & authorization |
| patients | id (UUID) | userId → users | Patient demographics |
| doctors | id (UUID) | userId → users | Doctor profiles |
| receptionists | id (UUID) | userId → users | Staff profiles |
| appointments | id (UUID) | patientId, doctorId, createdBy | Scheduling |
| prescriptions | id (UUID) | appointmentId, patientId, doctorId | E-prescriptions |
| prescription_items | id (UUID) | prescriptionId | Medications |
| audit_logs | id (UUID) | userId | Security audit trail |

---

## 🔐 Default Login Credentials

### Admin
```
Email: admin@hospital.com
Password: Admin@123
```

### Doctor
```
Email: dr.smith@hospital.com
Password: Doctor@123
```

### Receptionist
```
Email: receptionist@hospital.com
Password: Receptionist@123
```

### Patient
```
Email: patient1@email.com
Password: Patient@123
```

---

## 📋 Enum Values

### Role
- `ADMIN` - Full system access
- `DOCTOR` - Medical staff
- `PATIENT` - Hospital patients
- `RECEPTIONIST` - Front desk staff

### Gender
- `MALE`
- `FEMALE`
- `OTHER`

### Blood Group
- `A_POSITIVE`, `A_NEGATIVE`
- `B_POSITIVE`, `B_NEGATIVE`
- `AB_POSITIVE`, `AB_NEGATIVE`
- `O_POSITIVE`, `O_NEGATIVE`

### Appointment Status
- `SCHEDULED` - Confirmed appointment
- `COMPLETED` - Finished successfully
- `CANCELLED` - Cancelled by user
- `NO_SHOW` - Patient didn't arrive

---

## 🔍 Common Queries

### Find User by Email
```typescript
const user = await prisma.user.findUnique({
  where: { email: 'user@example.com' }
});
```

### Get Patient with Appointments
```typescript
const patient = await prisma.patient.findUnique({
  where: { id: patientId },
  include: {
    appointments: {
      include: { doctor: true }
    }
  }
});
```

### Get Doctor's Schedule
```typescript
const schedule = await prisma.appointment.findMany({
  where: {
    doctorId: doctorId,
    scheduledStart: {
      gte: today,
      lt: tomorrow
    }
  },
  orderBy: { scheduledStart: 'asc' }
});
```

### Create Prescription
```typescript
const prescription = await prisma.prescription.create({
  data: {
    appointmentId: appointmentId,
    patientId: patientId,
    doctorId: doctorId,
    notes: 'Instructions here',
    items: {
      create: [
        {
          medicineName: 'Amoxicillin',
          dosage: '500mg',
          frequency: 'Three times daily',
          durationDays: 7
        }
      ]
    }
  },
  include: { items: true }
});
```

---

## 📈 Key Indexes

### Performance Critical
```sql
-- Doctor scheduling (compound index)
appointments(doctor_id, scheduled_start)

-- User authentication
users(email) UNIQUE

-- Audit log queries
audit_logs(user_id)
audit_logs(created_at)
```

---

## 🔒 Security Features

### Password Hashing
- **Algorithm**: Bcrypt
- **Salt Rounds**: 10
- **Storage**: VARCHAR(255)

### JWT Tokens
- **Access Token**: 15 minutes expiry
- **Refresh Token**: 7 days expiry
- **Algorithm**: HS256

### Rate Limiting
- **Auth Endpoints**: 100 requests per 15 minutes
- **API Endpoints**: Default Express limits

### Audit Logging
- **All Actions**: Logged automatically
- **Retention**: 90 days active, 7 years archived
- **Fields**: user, action, resource, IP, timestamp

---

## 📊 Database Statistics

### Current Size (Development)
- Total Tables: 8
- Total Rows: ~50
- Database Size: ~5 MB
- Index Size: ~2 MB

### Expected Production (1 year)
- Total Rows: ~500,000
- Database Size: ~2 GB
- Index Size: ~500 MB
- Daily Growth: ~5 MB

---

## 🛠️ Troubleshooting

### Can't connect to database
```bash
# Check MySQL running
systemctl status mysql  # Linux
brew services list       # Mac
Get-Service MySQL        # Windows

# Test connection
mysql -u root -p hospital_db
```

### Migration failed
```bash
# Check status
npx prisma migrate status

# Resolve
npx prisma migrate resolve --applied "migration_name"
```

### Foreign key constraint error
```sql
-- Check constraints
SELECT * FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE
WHERE TABLE_SCHEMA = 'hospital_db';
```

---

## 📚 Documentation Index

1. **README.md** - Main overview
2. **MIGRATIONS.md** - Schema change history
3. **DATABASE_SHOWCASE.md** - Complete project presentation
4. **tables/USERS.md** - Users table specification
5. **tables/PATIENTS.md** - Patients table specification
6. **tables/DOCTORS.md** - Doctors table specification
7. **tables/RECEPTIONISTS.md** - Receptionists table specification
8. **tables/APPOINTMENTS.md** - Appointments table specification
9. **tables/PRESCRIPTIONS.md** - Prescriptions table specification
10. **tables/PRESCRIPTION_ITEMS.md** - Prescription items specification
11. **tables/AUDIT_LOGS.md** - Audit logs specification

---

## 🎯 Quick Links

### Prisma Studio
```bash
npx prisma studio
# Opens at http://localhost:5555
```

### Database Backup
```bash
# Create backup
mysqldump -u root -p hospital_db > backup.sql

# Restore
mysql -u root -p hospital_db < backup.sql
```

### Reset Database (DEV ONLY)
```bash
cd backend
npx prisma migrate reset
# This will:
# 1. Drop database
# 2. Create database
# 3. Run all migrations
# 4. Run seed script
```

---

## 📞 Support

For detailed information on each table:
- See `/database/tables/` directory
- Each table has comprehensive documentation
- Includes schemas, queries, and examples

---

**Last Updated**: November 24, 2025  
**Database Version**: 1.0.0  
**Prisma Version**: 5.9.1  
**MySQL Version**: 8.0
