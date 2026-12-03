import { Router } from 'express';
import { authorize } from '../middleware/auth.js';
import * as liveController from '../controllers/liveController.js';

const router = Router();
const controllers = authorize('admin', 'supervisor');

router.get('/places', liveController.getPlaces);
router.get('/', liveController.getLive);
router.post('/sim', controllers, liveController.updateSim);
router.post('/sim/random', controllers, liveController.createRandom);

export default router;
