import { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { workoutService } from '../services/workout.service';

export const workoutController = {
  create: asyncHandler(async (req: Request, res: Response) => {
    const item = await workoutService.create(req.user!.sub, req.body);
    res.status(201).json({ success: true, item });
  }),
  list: asyncHandler(async (req: Request, res: Response) => {
    const data = await workoutService.list(req.user!.sub, req.query as any);
    res.json({ success: true, ...data });
  }),
  get: asyncHandler(async (req: Request, res: Response) => {
    const item = await workoutService.getById(req.user!.sub, req.params.id);
    res.json({ success: true, item });
  }),
  update: asyncHandler(async (req: Request, res: Response) => {
    const item = await workoutService.update(req.user!.sub, req.params.id, req.body);
    res.json({ success: true, item });
  }),
  remove: asyncHandler(async (req: Request, res: Response) => {
    await workoutService.remove(req.user!.sub, req.params.id);
    res.json({ success: true });
  }),
};
