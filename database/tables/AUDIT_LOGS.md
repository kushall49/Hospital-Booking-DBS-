# 📜 Audit Logs Table Documentation

## Overview
The `audit_logs` table provides a comprehensive audit trail of all user actions in the system. It tracks who did what, when, and from where - essential for security, compliance (HIPAA), and troubleshooting.

## Table Structure

```sql
CREATE TABLE `audit_logs` (
  `id` VARCHAR(36) PRIMARY KEY,
  `user_id` VARCHAR(36) NOT NULL,
  `action` VARCHAR(191) NOT NULL,
  `resource` VARCHAR(191) NOT NULL,
  `details` JSON,
  `ip_address` VARCHAR(45),
  `user_agent` VARCHAR(500),
  `created_at` DATETIME(3) DEFAULT CURRENT_TIMESTAMP(3),
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
  INDEX `audit_logs_user_id_idx` (`user_id`),
  INDEX `audit_logs_created_at_idx` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```

## Column Details

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | VARCHAR(36) | PRIMARY KEY | UUID v4 for log entry |
| `user_id` | VARCHAR(36) | FK, NOT NULL | User who performed action |
| `action` | VARCHAR(191) | NOT NULL | Action type (e.g., "LOGIN", "CREATE_PATIENT") |
| `resource` | VARCHAR(191) | NOT NULL | Resource affected (e.g., "users", "appointments") |
| `details` | JSON | NULLABLE | Additional contextual information |
| `ip_address` | VARCHAR(45) | NULLABLE | IPv4 (15 chars) or IPv6 (45 chars) |
| `user_agent` | VARCHAR(500) | NULLABLE | Browser/client identification string |
| `created_at` | DATETIME(3) | DEFAULT NOW | When action occurred |

## Relationships

### Parent Table
```
users (1) ──→ (N) audit_logs
```
- **Cascade Delete**: When user deleted, their audit logs are also removed (consider retention policy)

## Action Types

### Authentication Actions
| Action | Description |
|--------|-------------|
| `LOGIN` | User successfully logged in |
| `LOGOUT` | User logged out |
| `LOGIN_FAILED` | Failed login attempt |
| `PASSWORD_CHANGE` | User changed their password |
| `PASSWORD_RESET` | Password reset requested/completed |
| `TOKEN_REFRESH` | JWT refresh token used |

### CRUD Operations
| Action | Description |
|--------|-------------|
| `CREATE_PATIENT` | New patient registered |
| `READ_PATIENT` | Patient record viewed |
| `UPDATE_PATIENT` | Patient record modified |
| `DELETE_PATIENT` | Patient record deleted |
| `CREATE_APPOINTMENT` | Appointment scheduled |
| `UPDATE_APPOINTMENT` | Appointment modified |
| `CANCEL_APPOINTMENT` | Appointment cancelled |
| `CREATE_PRESCRIPTION` | Prescription issued |
| `READ_PRESCRIPTION` | Prescription viewed |

### Administrative Actions
| Action | Description |
|--------|-------------|
| `CREATE_USER` | New user account created |
| `UPDATE_USER` | User account modified |
| `DEACTIVATE_USER` | User account deactivated |
| `ACTIVATE_USER` | User account activated |
| `EXPORT_DATA` | Data export requested (GDPR) |

## Resource Types

| Resource | Description | Related Table |
|----------|-------------|---------------|
| `users` | User accounts | users |
| `patients` | Patient records | patients |
| `doctors` | Doctor profiles | doctors |
| `receptionists` | Receptionist profiles | receptionists |
| `appointments` | Appointment records | appointments |
| `prescriptions` | Prescription records | prescriptions |
| `audit_logs` | Audit log access | audit_logs |
| `system` | System-level operations | N/A |

## JSON Schema - Details

The `details` field contains action-specific metadata:

### Login Details
```json
{
  "success": true,
  "method": "email_password",
  "deviceType": "desktop",
  "location": "New York, US"
}
```

### Patient Access Details
```json
{
  "patientId": "patient-uuid-123",
  "patientName": "John Doe",
  "fieldsAccessed": ["dob", "bloodGroup", "emergencyContact"],
  "reason": "Appointment preparation"
}
```

### Prescription Creation Details
```json
{
  "prescriptionId": "rx-uuid-456",
  "patientId": "patient-uuid-123",
  "appointmentId": "appt-uuid-789",
  "medicationCount": 3,
  "medications": ["Amoxicillin", "Ibuprofen", "Omeprazole"]
}
```

### Appointment Scheduling Details
```json
{
  "appointmentId": "appt-uuid-789",
  "patientId": "patient-uuid-123",
  "doctorId": "doctor-uuid-456",
  "scheduledStart": "2025-11-25T10:00:00Z",
  "duration": 60
}
```

## Indexes

| Index Name | Type | Columns | Purpose |
|------------|------|---------|---------|
| PRIMARY | Clustered | `id` | Fast log entry lookup |
| `audit_logs_user_id_idx` | Non-clustered | `user_id` | User activity history |
| `audit_logs_created_at_idx` | Non-clustered | `created_at` | Time-based queries, compliance reports |

## Sample Data

```sql
-- Login event
INSERT INTO audit_logs VALUES (
  'log-uuid-1',
  'user-uuid-1',
  'LOGIN',
  'users',
  '{"success":true,"method":"email_password"}',
  '192.168.1.100',
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120.0.0.0',
  '2025-11-24 09:00:00'
);

-- Patient record access
INSERT INTO audit_logs VALUES (
  'log-uuid-2',
  'doctor-user-uuid-1',
  'READ_PATIENT',
  'patients',
  '{"patientId":"patient-uuid-1","reason":"Appointment consultation"}',
  '192.168.1.101',
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120.0.0.0',
  '2025-11-24 10:15:00'
);

-- Appointment creation
INSERT INTO audit_logs VALUES (
  'log-uuid-3',
  'receptionist-user-uuid-1',
  'CREATE_APPOINTMENT',
  'appointments',
  '{"appointmentId":"appt-uuid-1","patientId":"patient-uuid-1","doctorId":"doctor-uuid-1"}',
  '192.168.1.102',
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120.0.0.0',
  '2025-11-24 11:30:00'
);
```

## Business Logic

### Automatic Logging Middleware
```typescript
// Express middleware to log all API requests
async function auditLogMiddleware(
  req: Request, 
  res: Response, 
  next: NextFunction
) {
  const originalSend = res.send;
  
  res.send = function(data) {
    // Only log after successful response
    if (res.statusCode < 400) {
      prisma.auditLog.create({
        data: {
          userId: req.user.id,
          action: determineAction(req),
          resource: determineResource(req),
          details: extractDetails(req, data),
          ipAddress: req.ip || req.connection.remoteAddress,
          userAgent: req.headers['user-agent']
        }
      }).catch(err => console.error('Audit log failed:', err));
    }
    
    return originalSend.call(this, data);
  };
  
  next();
}

function determineAction(req: Request): string {
  const method = req.method;
  const path = req.path;
  
  if (path.includes('/login')) return 'LOGIN';
  if (path.includes('/logout')) return 'LOGOUT';
  
  if (method === 'POST') return `CREATE_${getResource(path)}`;
  if (method === 'GET') return `READ_${getResource(path)}`;
  if (method === 'PUT' || method === 'PATCH') return `UPDATE_${getResource(path)}`;
  if (method === 'DELETE') return `DELETE_${getResource(path)}`;
  
  return 'UNKNOWN';
}
```

### HIPAA Compliance Logging
```typescript
// Log all PHI (Protected Health Information) access
async function logPHIAccess(
  userId: string,
  patientId: string,
  fieldsAccessed: string[],
  reason?: string
) {
  await prisma.auditLog.create({
    data: {
      userId: userId,
      action: 'READ_PATIENT',
      resource: 'patients',
      details: {
        patientId: patientId,
        fieldsAccessed: fieldsAccessed,
        reason: reason || 'Not specified',
        phiAccess: true // Flag for HIPAA reporting
      },
      ipAddress: getCurrentIP(),
      userAgent: getCurrentUserAgent()
    }
  });
}
```

## Common Queries

### Get User Activity Log
```typescript
const userActivity = await prisma.auditLog.findMany({
  where: { userId: userId },
  orderBy: { createdAt: 'desc' },
  take: 100
});
```

### Failed Login Attempts
```typescript
const failedLogins = await prisma.auditLog.findMany({
  where: {
    action: 'LOGIN_FAILED',
    createdAt: {
      gte: new Date(Date.now() - 24 * 60 * 60 * 1000) // Last 24 hours
    }
  },
  include: {
    user: {
      select: {
        email: true,
        role: true
      }
    }
  }
});

// Detect brute force attacks
const suspiciousIPs = failedLogins
  .reduce((acc, log) => {
    acc[log.ipAddress] = (acc[log.ipAddress] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

const bruteForceIPs = Object.entries(suspiciousIPs)
  .filter(([ip, count]) => count > 10)
  .map(([ip]) => ip);
```

### Patient Record Access History
```typescript
const accessHistory = await prisma.auditLog.findMany({
  where: {
    action: 'READ_PATIENT',
    details: {
      path: ['patientId'],
      equals: patientId
    }
  },
  include: {
    user: {
      select: {
        email: true,
        role: true
      }
    }
  },
  orderBy: { createdAt: 'desc' }
});
```

### System Activity Report (Last 7 Days)
```typescript
const weekAgo = new Date();
weekAgo.setDate(weekAgo.getDate() - 7);

const activitySummary = await prisma.auditLog.groupBy({
  by: ['action', 'resource'],
  where: {
    createdAt: { gte: weekAgo }
  },
  _count: { id: true },
  orderBy: { _count: { id: 'desc' } }
});
```

### Compliance Audit (HIPAA)
```sql
-- All PHI access in date range
SELECT 
  al.created_at,
  u.email,
  u.role,
  al.action,
  al.details->>'$.patientId' as patient_id,
  al.details->>'$.reason' as access_reason,
  al.ip_address
FROM audit_logs al
JOIN users u ON al.user_id = u.id
WHERE al.resource = 'patients'
  AND al.action LIKE '%PATIENT%'
  AND al.created_at BETWEEN '2025-01-01' AND '2025-12-31'
ORDER BY al.created_at DESC;
```

## Security Monitoring

### Suspicious Activity Detection
```typescript
interface SecurityAlert {
  type: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  description: string;
  userId: string;
  ipAddress: string;
}

async function detectSuspiciousActivity(): Promise<SecurityAlert[]> {
  const alerts: SecurityAlert[] = [];
  const last24h = new Date(Date.now() - 24 * 60 * 60 * 1000);
  
  // 1. Multiple failed logins
  const failedLogins = await prisma.auditLog.groupBy({
    by: ['userId', 'ipAddress'],
    where: {
      action: 'LOGIN_FAILED',
      createdAt: { gte: last24h }
    },
    _count: { id: true },
    having: { id: { _count: { gt: 5 } } }
  });
  
  failedLogins.forEach(log => {
    alerts.push({
      type: 'BRUTE_FORCE_ATTEMPT',
      severity: 'HIGH',
      description: `${log._count.id} failed login attempts`,
      userId: log.userId,
      ipAddress: log.ipAddress
    });
  });
  
  // 2. Access from unusual location
  // (Requires geolocation lookup)
  
  // 3. High volume of data exports
  const exports = await prisma.auditLog.count({
    where: {
      action: 'EXPORT_DATA',
      createdAt: { gte: last24h }
    }
  });
  
  if (exports > 10) {
    alerts.push({
      type: 'MASS_DATA_EXPORT',
      severity: 'CRITICAL',
      description: `${exports} data export requests in 24 hours`,
      userId: 'SYSTEM',
      ipAddress: 'MULTIPLE'
    });
  }
  
  return alerts;
}
```

## Retention & Archival

### Retention Policy
- **Active Logs**: Last 90 days (hot storage, fast queries)
- **Archived Logs**: 90 days to 7 years (cold storage, compliance)
- **Permanent Deletion**: After 7 years (legal requirement met)

### Archival Process
```typescript
async function archiveOldLogs() {
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - 90);
  
  // Export to cold storage (S3, tape backup, etc.)
  const logsToArchive = await prisma.auditLog.findMany({
    where: {
      createdAt: { lt: cutoffDate }
    }
  });
  
  // Save to archive
  await saveToArchiveStorage(logsToArchive);
  
  // Delete from active table
  await prisma.auditLog.deleteMany({
    where: {
      createdAt: { lt: cutoffDate }
    }
  });
  
  console.log(`Archived ${logsToArchive.length} audit log entries`);
}
```

## Performance Optimization

### Partitioning Strategy
For high-volume systems, partition by month:

```sql
-- Create partitioned table (MySQL 8.0+)
ALTER TABLE audit_logs
PARTITION BY RANGE (YEAR(created_at) * 100 + MONTH(created_at)) (
  PARTITION p202501 VALUES LESS THAN (202502),
  PARTITION p202502 VALUES LESS THAN (202503),
  PARTITION p202503 VALUES LESS THAN (202504),
  -- ... additional months
  PARTITION pmax VALUES LESS THAN MAXVALUE
);
```

### Query Optimization Tips
```typescript
// ✅ GOOD - Uses created_at index
prisma.auditLog.findMany({
  where: {
    createdAt: { gte: startDate, lte: endDate }
  },
  orderBy: { createdAt: 'desc' }
});

// ❌ BAD - Full table scan on JSON field
prisma.auditLog.findMany({
  where: {
    details: { path: ['patientId'], equals: 'some-id' }
  }
});

// ✅ BETTER - Use user_id index + filter in application
const logs = await prisma.auditLog.findMany({
  where: {
    userId: userId,
    resource: 'patients'
  }
});
const filtered = logs.filter(log => 
  log.details?.patientId === 'some-id'
);
```

## Constraints & Validations

### Database Level
- ✅ Foreign key to users (CASCADE delete)
- ✅ `user_id`, `action`, `resource` required
- ✅ Indexed for performance

### Application Level
- ✅ Action: Predefined enum values
- ✅ Resource: Valid table name
- ✅ IP Address: Valid IPv4/IPv6 format
- ✅ Details: Valid JSON structure

---

**Related Tables**: [Users](./USERS.md)

**Last Updated**: November 24, 2025
