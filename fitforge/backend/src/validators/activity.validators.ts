import { z } from 'zod';

export const streamSchema = z.object({
  activityType: z.enum(['steps', 'heart_rate', 'calories', 'distance']),
  value: z.number().nonnegative(),
  recordedAt: z.string().datetime().optional(),
});

export const historyQuery = z.object({
  activityType: z.enum(['steps', 'heart_rate', 'calories', 'distance']).optional(),
  hours: z.coerce.number().int().min(1).max(720).default(24),
});
