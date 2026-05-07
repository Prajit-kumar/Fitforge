import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { validateBody, validateQuery } from '../middleware/validate';
import {
  createWorkoutSchema,
  listWorkoutsQuery,
  updateWorkoutSchema,
} from '../validators/workout.validators';
import { workoutController } from '../controllers/workout.controller';

const router = Router();
router.use(authenticate);

router.get('/', validateQuery(listWorkoutsQuery), workoutController.list);
router.post('/', validateBody(createWorkoutSchema), workoutController.create);
router.get('/:id', workoutController.get);
router.patch('/:id', validateBody(updateWorkoutSchema), workoutController.update);
router.put('/:id', validateBody(updateWorkoutSchema), workoutController.update);
router.delete('/:id', workoutController.remove);

export default router;
