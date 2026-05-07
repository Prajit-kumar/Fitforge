import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { validateBody, validateQuery } from '../middleware/validate';
import { createWeightSchema, listWeightQuery } from '../validators/weight.validators';
import { weightController } from '../controllers/weight.controller';

const router = Router();
router.use(authenticate);

router.get('/', validateQuery(listWeightQuery), weightController.list);
router.post('/', validateBody(createWeightSchema), weightController.create);
router.delete('/:id', weightController.remove);

export default router;
