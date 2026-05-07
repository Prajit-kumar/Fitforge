import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { analyticsController } from '../controllers/analytics.controller';

const router = Router();
router.use(authenticate);

router.get('/weekly', analyticsController.weekly);
router.get('/monthly', analyticsController.monthly);
router.get('/goals', analyticsController.goals);

export default router;
