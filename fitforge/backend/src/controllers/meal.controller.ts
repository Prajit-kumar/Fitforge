import { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { mealService } from '../services/meal.service';

export const mealController = {
  create: asyncHandler(async (req: Request, res: Response) => {
    const item = await mealService.create(req.user!.sub, req.body);
    res.status(201).json({ success: true, item });
  }),
  list: asyncHandler(async (req: Request, res: Response) => {
    const data = await mealService.list(req.user!.sub, req.query);
    res.json({ success: true, ...data });
  }),
  get: asyncHandler(async (req: Request, res: Response) => {
    const item = await mealService.getById(req.user!.sub, req.params.id);
    res.json({ success: true, item });
  }),
  update: asyncHandler(async (req: Request, res: Response) => {
    const item = await mealService.update(req.user!.sub, req.params.id, req.body);
    res.json({ success: true, item });
  }),
  remove: asyncHandler(async (req: Request, res: Response) => {
    await mealService.remove(req.user!.sub, req.params.id);
    res.json({ success: true });
  }),
  daily: asyncHandler(async (req: Request, res: Response) => {
    const date = req.query.date ? new Date(String(req.query.date)) : new Date();
    const data = await mealService.dailySummary(req.user!.sub, date);
    res.json({ success: true, ...data });
  }),
};
