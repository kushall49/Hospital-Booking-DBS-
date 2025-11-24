import { Router } from 'express';
import {
  createAppointment,
  getAppointments,
  getAppointment,
  updateAppointment,
  cancelAppointment,
  createAppointmentSchema,
  updateAppointmentSchema,
} from '../controllers/appointmentController';
import { authenticate } from '../middlewares/auth';
import { authorize } from '../middlewares/authorize';
import { validateRequest } from '../middlewares/validate';
import { auditLog } from '../middlewares/auditLog';

const router = Router();

// All routes require authentication
router.use(authenticate);

router.post(
  '/',
  authorize('ADMIN', 'DOCTOR', 'RECEPTIONIST', 'PATIENT'),
  validateRequest({ body: createAppointmentSchema.shape.body }),
  auditLog('CREATE', 'APPOINTMENT'),
  createAppointment
);

router.get('/', getAppointments);

router.get('/:id', getAppointment);

router.put(
  '/:id',
  authorize('ADMIN', 'DOCTOR', 'RECEPTIONIST'),
  validateRequest({ body: updateAppointmentSchema.shape.body }),
  auditLog('UPDATE', 'APPOINTMENT'),
  updateAppointment
);

router.patch(
  '/:id/cancel',
  authorize('ADMIN', 'DOCTOR', 'RECEPTIONIST', 'PATIENT'),
  auditLog('CANCEL', 'APPOINTMENT'),
  cancelAppointment
);

export default router;
