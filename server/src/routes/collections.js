import { Router } from 'express';
import Collection from '../models/Collection.js';
import { attachCrud } from './crud.js';
import * as collectionController from '../controllers/collectionController.js';

const router = Router();

router.get('/', collectionController.list);
attachCrud(router, Collection, collectionController.crudOptions);

export default router;
