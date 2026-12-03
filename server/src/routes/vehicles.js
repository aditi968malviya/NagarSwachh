import { Router } from 'express';
import Vehicle from '../models/Vehicle.js';
import { attachCrud } from './crud.js';
import * as vehicleController from '../controllers/vehicleController.js';

const router = Router();

router.get('/', vehicleController.list);
attachCrud(router, Vehicle, vehicleController.crudOptions);

export default router;
