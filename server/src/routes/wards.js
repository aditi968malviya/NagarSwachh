import { Router } from 'express';
import Ward from '../models/Ward.js';
import { attachCrud } from './crud.js';
import * as wardController from '../controllers/wardController.js';

const router = Router();

router.get('/', wardController.list);
attachCrud(router, Ward, wardController.crudOptions);

export default router;
