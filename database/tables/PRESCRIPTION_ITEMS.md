# 💊 Prescription Items Table Documentation

## Overview
The `prescription_items` table stores individual medications within a prescription. Each item represents one specific drug with its dosage instructions, frequency, and treatment duration.

## Table Structure

```sql
CREATE TABLE `prescription_items` (
  `id` VARCHAR(36) PRIMARY KEY,
  `prescription_id` VARCHAR(36) NOT NULL,
  `medicine_name` VARCHAR(191) NOT NULL,
  `dosage` VARCHAR(191) NOT NULL,
  `frequency` VARCHAR(191) NOT NULL,
  `duration_days` INT NOT NULL,
  FOREIGN KEY (`prescription_id`) REFERENCES `prescriptions`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```

## Column Details

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | VARCHAR(36) | PRIMARY KEY | UUID v4 for medication item |
| `prescription_id` | VARCHAR(36) | FK, NOT NULL | Parent prescription reference |
| `medicine_name` | VARCHAR(191) | NOT NULL | Generic or brand name of medication |
| `dosage` | VARCHAR(191) | NOT NULL | Strength/quantity per dose (e.g., "500mg", "10ml") |
| `frequency` | VARCHAR(191) | NOT NULL | How often to take (e.g., "Three times daily") |
| `duration_days` | INT | NOT NULL | Treatment duration in days (1-365) |

## Relationships

### Parent Table
```
prescriptions (1) ──→ (N) prescription_items
```
- **Cascade Delete**: Deleting prescription removes all items

## Sample Data

```sql
-- Antibiotic for infection
INSERT INTO prescription_items VALUES (
  'rxitem-uuid-1',
  'rx-uuid-1',
  'Amoxicillin',
  '500mg',
  'Three times daily (every 8 hours)',
  7
);

-- Pain reliever
INSERT INTO prescription_items VALUES (
  'rxitem-uuid-2',
  'rx-uuid-1',
  'Ibuprofen',
  '200mg',
  'Every 6 hours as needed for pain',
  5
);

-- Blood pressure medication
INSERT INTO prescription_items VALUES (
  'rxitem-uuid-3',
  'rx-uuid-2',
  'Lisinopril',
  '10mg',
  'Once daily in the morning',
  30
);
```

## Common Medication Patterns

### Dosage Formats
| Format | Example | Use Case |
|--------|---------|----------|
| Weight | 500mg, 250mg, 1g | Tablets, capsules |
| Volume | 5ml, 10ml, 2.5ml | Liquids, syrups |
| Units | 10 units, 500 IU | Insulin, vitamins |
| Percentage | 2.5%, 0.1% | Topical creams, eye drops |
| Count | 1 tablet, 2 capsules | Solid forms |

### Frequency Patterns
| Pattern | Description | Times per Day |
|---------|-------------|---------------|
| Once daily | QD (quaque die) | 1 |
| Twice daily | BID (bis in die) | 2 |
| Three times daily | TID (ter in die) | 3 |
| Four times daily | QID (quater in die) | 4 |
| Every 4 hours | Q4H | 6 |
| Every 6 hours | Q6H | 4 |
| Every 8 hours | Q8H | 3 |
| Every 12 hours | Q12H | 2 |
| As needed | PRN (pro re nata) | Variable |
| Before meals | AC (ante cibum) | 3 |
| After meals | PC (post cibum) | 3 |
| At bedtime | HS (hora somni) | 1 |

### Duration Ranges
| Duration | Typical Use |
|----------|-------------|
| 3-7 days | Acute infections, antibiotics |
| 7-14 days | Extended antibiotic courses |
| 14-30 days | Chronic condition trial |
| 30+ days | Long-term maintenance |
| 90 days | Quarterly refills |
| 180 days | Semi-annual prescriptions |

## Business Logic

### Validation Rules
```typescript
interface MedicationValidation {
  medicineName: {
    minLength: 2,
    maxLength: 100,
    pattern: /^[A-Za-z0-9\s\-\(\)]+$/ // Alphanumeric, spaces, hyphens, parentheses
  },
  dosage: {
    minLength: 2,
    maxLength: 50,
    pattern: /^[0-9\.]+(mg|g|ml|units?|IU|%).*$/ // Number + unit
  },
  frequency: {
    minLength: 5,
    maxLength: 100
  },
  durationDays: {
    min: 1,
    max: 365 // Max 1 year
  }
}

function validatePrescriptionItem(item: PrescriptionItem): ValidationResult {
  const errors: string[] = [];
  
  // Validate medicine name
  if (item.medicineName.length < 2 || item.medicineName.length > 100) {
    errors.push('Medicine name must be 2-100 characters');
  }
  
  // Validate dosage format
  if (!item.dosage.match(/^[0-9\.]+\s*(mg|g|ml|mcg|units?|IU|%)/i)) {
    errors.push('Dosage must include amount and unit (e.g., "500mg")');
  }
  
  // Validate frequency
  if (item.frequency.length < 5) {
    errors.push('Frequency must be descriptive (e.g., "Three times daily")');
  }
  
  // Validate duration
  if (item.durationDays < 1 || item.durationDays > 365) {
    errors.push('Duration must be between 1 and 365 days');
  }
  
  return {
    valid: errors.length === 0,
    errors
  };
}
```

### Drug Interaction Checking
```typescript
async function checkDrugInteractions(
  patientId: string,
  newMedication: string
): Promise<InteractionWarning[]> {
  // Get all active prescriptions
  const activeMeds = await prisma.prescriptionItem.findMany({
    where: {
      prescription: {
        patientId: patientId,
        issuedAt: {
          gte: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000) // Last 90 days
        }
      }
    },
    include: { prescription: true }
  });
  
  // Check each active medication against new one
  const warnings: InteractionWarning[] = [];
  
  for (const med of activeMeds) {
    const endDate = new Date(med.prescription.issuedAt);
    endDate.setDate(endDate.getDate() + med.durationDays);
    
    // Only check if medication is still active
    if (endDate > new Date()) {
      const interaction = await checkInteractionAPI(
        med.medicineName,
        newMedication
      );
      
      if (interaction) {
        warnings.push({
          severity: interaction.severity,
          description: interaction.description,
          medication1: med.medicineName,
          medication2: newMedication
        });
      }
    }
  }
  
  return warnings;
}
```

## Common Queries

### Get All Items for Prescription
```typescript
const items = await prisma.prescriptionItem.findMany({
  where: { prescriptionId: prescriptionId },
  orderBy: { medicineName: 'asc' }
});
```

### Add Items to Existing Prescription
```typescript
await prisma.prescriptionItem.createMany({
  data: [
    {
      prescriptionId: prescriptionId,
      medicineName: 'Aspirin',
      dosage: '81mg',
      frequency: 'Once daily',
      durationDays: 30
    },
    {
      prescriptionId: prescriptionId,
      medicineName: 'Atorvastatin',
      dosage: '20mg',
      frequency: 'Once daily at bedtime',
      durationDays: 30
    }
  ]
});
```

### Get Patient's Current Medications
```typescript
const currentMeds = await prisma.prescriptionItem.findMany({
  where: {
    prescription: {
      patientId: patientId,
      issuedAt: {
        gte: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000)
      }
    }
  },
  include: {
    prescription: {
      include: {
        doctor: {
          select: {
            firstName: true,
            lastName: true,
            specialization: true
          }
        }
      }
    }
  }
});

// Filter for still active medications
const active = currentMeds.filter(item => {
  const endDate = new Date(item.prescription.issuedAt);
  endDate.setDate(endDate.getDate() + item.durationDays);
  return endDate > new Date();
});
```

### Most Prescribed Medications
```typescript
const topMedications = await prisma.prescriptionItem.groupBy({
  by: ['medicineName'],
  _count: { id: true },
  orderBy: { _count: { id: 'desc' } },
  take: 20
});
```

## Medication Database Integration

### Drug Information Lookup
```typescript
interface DrugInfo {
  name: string;
  genericName: string;
  brandNames: string[];
  class: string;
  indications: string[];
  contraindications: string[];
  sideEffects: string[];
  interactions: string[];
  warnings: string[];
}

async function getMedicationInfo(medicineName: string): Promise<DrugInfo> {
  // Integration with RxNorm or FDA API
  const response = await fetch(
    `https://rxnav.nlm.nih.gov/REST/drugs.json?name=${encodeURIComponent(medicineName)}`
  );
  
  const data = await response.json();
  return parseDrugInfo(data);
}
```

### Formulary Checking
```typescript
interface FormularyStatus {
  covered: boolean;
  tier: number; // 1-4
  priorAuthRequired: boolean;
  quantityLimits?: string;
  stepTherapyRequired: boolean;
}

async function checkFormulary(
  insuranceId: string,
  medicineName: string
): Promise<FormularyStatus> {
  // Check if drug is covered by patient's insurance
  // Integration with pharmacy benefit manager (PBM)
}
```

## Reporting & Analytics

### Medication Utilization Report
```sql
SELECT 
  medicine_name,
  COUNT(DISTINCT prescription_id) as prescription_count,
  COUNT(*) as total_items,
  AVG(duration_days) as avg_duration,
  MODE(dosage) as most_common_dosage,
  MODE(frequency) as most_common_frequency
FROM prescription_items
WHERE prescription_id IN (
  SELECT id FROM prescriptions 
  WHERE issued_at >= DATE_SUB(NOW(), INTERVAL 1 YEAR)
)
GROUP BY medicine_name
ORDER BY prescription_count DESC;
```

### Antibiotic Stewardship
```typescript
// Track antibiotic prescribing patterns
const antibiotics = [
  'Amoxicillin', 'Azithromycin', 'Ciprofloxacin', 
  'Doxycycline', 'Cephalexin'
];

const antibioticUsage = await prisma.prescriptionItem.findMany({
  where: {
    medicineName: { in: antibiotics },
    prescription: {
      issuedAt: {
        gte: startDate,
        lte: endDate
      }
    }
  },
  include: {
    prescription: {
      include: {
        doctor: {
          select: {
            firstName: true,
            lastName: true,
            specialization: true
          }
        }
      }
    }
  }
});

// Analyze by specialty
const bySpecialty = groupBy(
  antibioticUsage, 
  item => item.prescription.doctor.specialization
);
```

## Performance Notes

- **Average Row Size**: ~250 bytes
- **Expected Growth**: ~1500 items per month (3 items per prescription)
- **Query Performance**: O(1) by ID, O(n) by prescription_id (small n)
- **Index Recommendation**: Add index on `medicine_name` if searching by drug frequently

## Constraints & Validations

### Database Level
- ✅ Foreign key to prescriptions (CASCADE delete)
- ✅ All fields required (NOT NULL)
- ✅ `duration_days` must be positive integer

### Application Level
- ✅ Medicine name: 2-100 chars, alphanumeric
- ✅ Dosage: Must include unit (mg, ml, etc.)
- ✅ Frequency: Descriptive (min 5 chars)
- ✅ Duration: 1-365 days
- ✅ Drug interaction checking
- ✅ Allergy checking (cross-reference patient allergies)

## Future Enhancements

### Planned Features
1. **Barcode/NDC Integration**: Link to National Drug Code for pharmacy
2. **Substitution Rules**: Generic alternatives allowed flag
3. **Refill Tracking**: Number of refills authorized
4. **Quantity Prescribed**: Total quantity (e.g., 30 tablets)
5. **Route of Administration**: Oral, topical, injection, etc.
6. **Special Instructions**: "Take with food", "Avoid sunlight", etc.

### Schema Changes (Future)
```sql
ALTER TABLE prescription_items ADD COLUMN ndc_code VARCHAR(11);
ALTER TABLE prescription_items ADD COLUMN quantity INT;
ALTER TABLE prescription_items ADD COLUMN refills_allowed INT DEFAULT 0;
ALTER TABLE prescription_items ADD COLUMN route VARCHAR(50);
ALTER TABLE prescription_items ADD COLUMN special_instructions TEXT;
ALTER TABLE prescription_items ADD COLUMN allow_substitution BOOLEAN DEFAULT TRUE;
```

---

**Related Tables**: [Prescriptions](./PRESCRIPTIONS.md) | [Appointments](./APPOINTMENTS.md)

**Last Updated**: November 24, 2025
