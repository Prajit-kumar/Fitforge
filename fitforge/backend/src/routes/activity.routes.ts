import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { validateBody, validateQuery } from '../middleware/validate';
import { historyQuery, streamSchema } from '../validators/activity.validators';
import { activityController } from '../controllers/activity.controller';

const router = Router();
router.use(authenticate);

router.post('/stream', validateBody(streamSchema), activityController.stream);
router.get('/live', activityController.live);
router.get('/history', validateQuery(historyQuery), activityController.history);

export default router;
