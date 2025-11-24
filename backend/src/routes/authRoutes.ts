import { Router } from 'express';
import {
  register,
  login,
  refresh,
  logout,
  getCurrentUser,
  registerSchema,
  loginSchema,
  refreshSchema,
} from '../controllers/authController';
import { authenticate } from '../middlewares/auth';
import { validateRequest } from '../middlewares/validate';
import { authLimiter } from '../middlewares/rateLimit';

const router = Router();

router.post('/register', authLimiter, validateRequest({ body: registerSchema.shape.body }), register);
router.post('/login', authLimiter, validateRequest({ body: loginSchema.shape.body }), login);
router.post('/refresh', validateRequest({ body: refreshSchema.shape.body }), refresh);
router.post('/logout', authenticate, logout);
router.get('/me', authenticate, getCurrentUser);

export default router;
