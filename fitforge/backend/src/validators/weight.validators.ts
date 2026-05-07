import { z } from 'zod';

export const createWeightSchema = z.object({
  weight: z.number().min(20).max(500),
  loggedAt: z.string().datetime().optional(),
});

export const listWeightQuery = z.object({
  from: z.string().datetime().optional(),
  to: z.string().datetime().optional(),
  page: z.coerce.number().int().positive().default(1),
  pageSize: z.coerce.number().int().min(1).max(365).default(60),
});
