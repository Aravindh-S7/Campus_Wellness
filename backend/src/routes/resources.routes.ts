import { Router } from 'express';
import * as resourcesController from '../controllers/resources.controller';
import { authenticate } from '../middleware/auth';

const router = Router();

router.use(authenticate);
router.get('/', resourcesController.getResources);
router.get('/:id', resourcesController.getResourceById);
router.get('/tag/:tag', resourcesController.getResourcesByTag);

export default router;
