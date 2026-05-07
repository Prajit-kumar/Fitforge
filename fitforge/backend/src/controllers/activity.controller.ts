import { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { activityService } from '../services/activity.service';
import { publishActivity } from '../kafka/producer';

export const activityController = {
  // Push a new activity event - publishes to Kafka. The consumer persists.
  stream: asyncHandler(async (req: Request, res: Response) => {
    const event = { userId: req.user!.sub, ...req.body };
    try {
      await publishActivity(event);
    } catch (err) {
      // Fallback: persist directly if Kafka unavailable
      await activityService.store(event);
    }
    res.status(202).json({ success: true });
  }),

  live: asyncHandler(async (req: Request, res: Response) => {
    const samples = await activityService.live(req.user!.sub);
    res.json({ success: true, samples });
  }),

  history: asyncHandler(async (req: Request, res: Response) => {
    const items = await activityService.history(
      req.user!.sub,
      Number(req.query.hours ?? 24),
      req.query.activityType as string | undefined,
    );
    res.json({ success: true, items });
  }),
};
