import { Router } from 'express';
import { protect } from '../middleware/auth.js';
import * as authController from '../controllers/authController.js';

const router = Router();

router.post('/login', authController.login);
// Public sign-up is for citizens only; staff accounts are created by an admin.
router.post('/register', authController.register);
router.get('/me', protect, authController.getMe);
router.put('/me', protect, authController.updateMe);

export default router;
