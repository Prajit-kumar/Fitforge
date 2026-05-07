import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { validateBody, validateQuery } from '../middleware/validate';
import {
  createMealSchema,
  listMealsQuery,
  updateMealSchema,
} from '../validators/meal.validators';
import { mealController } from '../controllers/meal.controller';

const router = Router();
router.use(authenticate);

router.get('/', validateQuery(listMealsQuery), mealController.list);
router.get('/daily', mealController.daily);
router.post('/', validateBody(createMealSchema), mealController.create);
router.get('/:id', mealController.get);
router.patch('/:id', validateBody(updateMealSchema), mealController.update);
router.put('/:id', validateBody(updateMealSchema), mealController.update);
router.delete('/:id', mealController.remove);

export default router;
