import { Router } from 'express';
import Landfill from '../models/Landfill.js';
import { authorize } from '../middleware/auth.js';
import { attachCrud } from './crud.js';
import * as landfillController from '../controllers/landfillController.js';

const router = Router();

router.get('/', landfillController.list);
router.get('/:id/entries', landfillController.getEntries);
router.post('/:id/entries', authorize('admin', 'supervisor', 'operator'), landfillController.createEntry);
router.delete('/entries/:entryId', authorize('admin', 'supervisor'), landfillController.deleteEntry);

attachCrud(router, Landfill, landfillController.crudOptions);

export default router;
