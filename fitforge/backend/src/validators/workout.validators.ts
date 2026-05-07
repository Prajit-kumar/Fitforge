import { z } from 'zod';

export const exerciseSchema = z.object({
  exerciseName: z.string().min(1).max(120),
  sets: z.number().int().nonnegative(),
  reps: z.number().int().nonnegative(),
  weight: z.number().nonnegative(),
});

export const createWorkoutSchema = z.object({
  workoutName: z.string().min(1).max(120),
  category: z.enum(['strength', 'cardio', 'hiit', 'yoga', 'custom']).default('custom'),
  duration: z.number().int().positive(),
  caloriesBurned: z.number().int().nonnegative().optional(),
  notes: z.string().max(2000).optional(),
  exercises: z.array(exerciseSchema).default([]),
});

export const updateWorkoutSchema = createWorkoutSchema.partial();

export const listWorkoutsQuery = z.object({
  category: z.enum(['strength', 'cardio', 'hiit', 'yoga', 'custom']).optional(),
  from: z.string().datetime().optional(),
  to: z.string().datetime().optional(),
  page: z.coerce.number().int().positive().default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});

export type CreateWorkoutInput = z.infer<typeof createWorkoutSchema>;
export type UpdateWorkoutInput = z.infer<typeof updateWorkoutSchema>;
