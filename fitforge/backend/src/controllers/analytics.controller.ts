import { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { analyticsService } from '../services/analytics.service';

export const analyticsController = {
  weekly: asyncHandler(async (req: Request, res: Response) => {
    const data = await analyticsService.weekly(req.user!.sub);
    res.json({ success: true, ...data });
  }),
  monthly: asyncHandler(async (req: Request, res: Response) => {
    const data = await analyticsService.monthly(req.user!.sub);
    res.json({ success: true, ...data });
  }),
  goals: asyncHandler(async (req: Request, res: Response) => {
    const data = await analyticsService.goals(req.user!.sub);
    res.json({ success: true, ...data });
  }),
};
