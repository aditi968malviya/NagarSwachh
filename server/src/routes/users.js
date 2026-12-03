import { Router } from 'express';
import User from '../models/User.js';
import { authorize } from '../middleware/auth.js';
import { attachCrud } from './crud.js';
import * as userController from '../controllers/userController.js';

const router = Router();

router.use(authorize('admin'));

router.get('/', userController.list);
attachCrud(router, User, userController.crudOptions);

export default router;
