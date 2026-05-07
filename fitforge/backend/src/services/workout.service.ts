import { prisma } from '../prisma/client';
import { NotFound, Forbidden } from '../utils/AppError';
import { CreateWorkoutInput, UpdateWorkoutInput } from '../validators/workout.validators';

// Crude per-category MET-based estimate when caloriesBurned is missing.
const MET_PER_CATEGORY: Record<string, number> = {
  strength: 5,
  cardio: 8,
  hiit: 10,
  yoga: 3,
  custom: 5,
};

function estimateCalories(category: string, durationMinutes: number, userWeightKg = 70): number {
  const met = MET_PER_CATEGORY[category] ?? 5;
  // calories = MET * weight(kg) * duration(hours)
  return Math.round(met * userWeightKg * (durationMinutes / 60));
}

export const workoutService = {
  async create(userId: string, input: CreateWorkoutInput) {
    let calories = input.caloriesBurned;
    if (!calories) {
      const user = await prisma.user.findUnique({ where: { id: userId }, select: { weight: true } });
      calories = estimateCalories(input.category, input.duration, Number(user?.weight ?? 70));
    }
    return prisma.workout.create({
      data: {
        userId,
        workoutName: input.workoutName,
        category: input.category,
        duration: input.duration,
        caloriesBurned: calories,
        notes: input.notes,
        exercises: { create: input.exercises },
      },
      include: { exercises: true },
    });
  },

  async list(userId: string, q: { category?: string; from?: string; to?: string; page: number; pageSize: number }) {
    const where: any = { userId };
    if (q.category) where.category = q.category;
    if (q.from || q.to) {
      where.createdAt = {};
      if (q.from) where.createdAt.gte = new Date(q.from);
      if (q.to) where.createdAt.lte = new Date(q.to);
    }
    const [items, total] = await Promise.all([
      prisma.workout.findMany({
        where,
        include: { exercises: true },
        orderBy: { createdAt: 'desc' },
        skip: (q.page - 1) * q.pageSize,
        take: q.pageSize,
      }),
      prisma.workout.count({ where }),
    ]);
    return { items, total, page: q.page, pageSize: q.pageSize };
  },

  async getById(userId: string, id: string) {
    const w = await prisma.workout.findUnique({ where: { id }, include: { exercises: true } });
    if (!w) throw NotFound('Workout not found');
    if (w.userId !== userId) throw Forbidden();
    return w;
  },

  async update(userId: string, id: string, input: UpdateWorkoutInput) {
    await this.getById(userId, id);
    const { exercises, ...rest } = input;
    return prisma.$transaction(async (tx) => {
      const updated = await tx.workout.update({
        where: { id },
        data: rest,
      });
      if (exercises) {
        await tx.exercise.deleteMany({ where: { workoutId: id } });
        if (exercises.length > 0) {
          await tx.exercise.createMany({
            data: exercises.map((e) => ({ ...e, workoutId: id })),
          });
        }
      }
      return tx.workout.findUnique({ where: { id: updated.id }, include: { exercises: true } });
    });
  },

  async remove(userId: string, id: string) {
    await this.getById(userId, id);
    await prisma.workout.delete({ where: { id } });
  },
};
