import { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { weightService } from '../services/weight.service';

export const weightController = {
  create: asyncHandler(async (req: Request, res: Response) => {
    const item = await weightService.create(req.user!.sub, req.body);
    res.status(201).json({ success: true, item });
  }),
  list: asyncHandler(async (req: Request, res: Response) => {
    const data = await weightService.list(req.user!.sub, req.query);
    res.json({ success: true, ...data });
  }),
  remove: asyncHandler(async (req: Request, res: Response) => {
    await weightService.remove(req.user!.sub, req.params.id);
    res.json({ success: true });
  }),
};
