import { Router } from 'express';
import RecyclingPlant from '../models/RecyclingPlant.js';
import { authorize } from '../middleware/auth.js';
import { attachCrud } from './crud.js';
import * as plantController from '../controllers/plantController.js';

const router = Router();
const LOG_WRITERS = ['admin', 'supervisor', 'operator'];

router.get('/', plantController.list);
router.get('/:id/logs', plantController.getLogs);
router.post('/:id/logs', authorize(...LOG_WRITERS), plantController.createLog);
router.delete('/logs/:logId', authorize('admin', 'supervisor'), plantController.deleteLog);

attachCrud(router, RecyclingPlant, plantController.crudOptions);

export default router;
