import { Router } from 'express';
import { protect } from '../middleware/auth.js';
import * as analyticsController from '../controllers/analyticsController.js';

const router = Router();

router.get('/overview', analyticsController.getOverview);
router.get('/supervisor-overview', protect, analyticsController.getSupervisorOverview);
// Lightweight feed for the notification bell.
router.get('/alerts', analyticsController.getAlerts);
router.get('/report', analyticsController.getReport);

export default router;
