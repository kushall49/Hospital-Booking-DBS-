import { Router } from 'express';
import {
  createPrescription,
  getPrescriptions,
  getPrescription,
  getPatientPrescriptions,
  createPrescriptionSchema,
} from '../controllers/prescriptionController';
import { authenticate } from '../middlewares/auth';
import { authorize } from '../middlewares/authorize';
import { validateRequest } from '../middlewares/validate';
import { auditLog } from '../middlewares/auditLog';

const router = Router();

// All routes require authentication
router.use(authenticate);

router.post(
  '/',
  authorize('DOCTOR'),
  validateRequest({ body: createPrescriptionSchema.shape.body }),
  auditLog('CREATE', 'PRESCRIPTION'),
  createPrescription
);

router.get('/', getPrescriptions);

router.get('/:id', getPrescription);

router.get(
  '/patient/:patientId',
  authorize('ADMIN', 'DOCTOR', 'RECEPTIONIST', 'PATIENT'),
  getPatientPrescriptions
);

export default router;
