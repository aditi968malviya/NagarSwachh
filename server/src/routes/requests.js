import { Router } from 'express';
import { STAFF_ROLES } from '../models/User.js';
import { authorize } from '../middleware/auth.js';
import * as requestController from '../controllers/requestController.js';

const router = Router();
const staffOnly = authorize(...STAFF_ROLES);

router.get('/stats', staffOnly, requestController.getStats);
router.get('/', requestController.list);
router.post('/', requestController.createRequest);
router.patch('/:id/resolve', staffOnly, requestController.resolveRequest);
router.patch('/:id/cancel', requestController.cancelRequest);

export default router;
