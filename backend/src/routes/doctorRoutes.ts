import { Router } from 'express';
import {
  getDoctors,
  getDoctor,
  getDoctorSlots,
  updateDoctor,
  deleteDoctor,
  updateDoctorSchema,
} from '../controllers/doctorController';
import { authenticate } from '../middlewares/auth';
import { authorize } from '../middlewares/authorize';
import { validateRequest } from '../middlewares/validate';
import { auditLog } from '../middlewares/auditLog';

const router = Router();

// All routes require authentication
router.use(authenticate);

router.get('/', getDoctors);

router.get('/:id', getDoctor);

router.get('/:id/slots', getDoctorSlots);

router.put(
  '/:id',
  authorize('ADMIN', 'DOCTOR'),
  validateRequest({ body: updateDoctorSchema.shape.body }),
  auditLog('UPDATE', 'DOCTOR'),
  updateDoctor
);

router.delete(
  '/:id',
  authorize('ADMIN'),
  auditLog('DELETE', 'DOCTOR'),
  deleteDoctor
);

export default router;
