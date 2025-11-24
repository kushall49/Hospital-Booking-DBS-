import { Router } from 'express';
import {
  getPatients,
  getPatient,
  updatePatient,
  deletePatient,
  updatePatientSchema,
} from '../controllers/patientController';
import { authenticate } from '../middlewares/auth';
import { authorize } from '../middlewares/authorize';
import { validateRequest } from '../middlewares/validate';
import { auditLog } from '../middlewares/auditLog';

const router = Router();

// All routes require authentication
router.use(authenticate);

router.get(
  '/',
  authorize('ADMIN', 'DOCTOR', 'RECEPTIONIST'),
  getPatients
);

router.get(
  '/:id',
  authorize('ADMIN', 'DOCTOR', 'RECEPTIONIST', 'PATIENT'),
  getPatient
);

router.put(
  '/:id',
  authorize('ADMIN', 'RECEPTIONIST', 'PATIENT'),
  validateRequest({ body: updatePatientSchema.shape.body }),
  auditLog('UPDATE', 'PATIENT'),
  updatePatient
);

router.delete(
  '/:id',
  authorize('ADMIN'),
  auditLog('DELETE', 'PATIENT'),
  deletePatient
);

export default router;
