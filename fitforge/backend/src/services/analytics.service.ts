import { prisma } from '../prisma/client';

function rangeForDays(days: number) {
  const to = new Date();
  const from = new Date();
  from.setDate(to.getDate() - days);
  from.setHours(0, 0, 0, 0);
  return { from, to };
}

function bucketByDay<T extends { createdAt?: Date; loggedAt?: Date; recordedAt?: Date }>(
  items: T[],
  dateKey: keyof T,
): Record<string, T[]> {
  return items.reduce<Record<string, T[]>>((acc, item) => {
    const d = item[dateKey] as unknown as Date;
    const key = new Date(d).toISOString().slice(0, 10);
    (acc[key] ||= []).push(item);
    return acc;
  }, {});
}

export const analyticsService = {
  async weekly(userId: string) {
    const { from } = rangeForDays(7);
    const [workouts, meals, weights] = await Promise.all([
      prisma.workout.findMany({
        where: { userId, createdAt: { gte: from } },
        select: { createdAt: true, duration: true, caloriesBurned: true, category: true },
      }),
      prisma.meal.findMany({
        where: { userId, createdAt: { gte: from } },
        select: { createdAt: true, calories: true, protein: true, carbs: true, fats: true },
      }),
      prisma.weightLog.findMany({
        where: { userId, loggedAt: { gte: from } },
        select: { loggedAt: true, weight: true, bmi: true },
        orderBy: { loggedAt: 'asc' },
      }),
    ]);

    const workoutByDay = bucketByDay(workouts, 'createdAt');
    const mealByDay = bucketByDay(meals, 'createdAt');

    const days: Array<{
      date: string;
      caloriesBurned: number;
      caloriesEaten: number;
      workoutMinutes: number;
      protein: number;
      carbs: number;
      fats: number;
    }> = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      const ws = workoutByDay[key] ?? [];
      const ms = mealByDay[key] ?? [];
      days.push({
        date: key,
        caloriesBurned: ws.reduce((s, w) => s + w.caloriesBurned, 0),
        caloriesEaten: ms.reduce((s, m) => s + m.calories, 0),
        workoutMinutes: ws.reduce((s, w) => s + w.duration, 0),
        protein: ms.reduce((s, m) => s + Number(m.protein), 0),
        carbs: ms.reduce((s, m) => s + Number(m.carbs), 0),
        fats: ms.reduce((s, m) => s + Number(m.fats), 0),
      });
    }

    return {
      days,
      totals: days.reduce(
        (acc, d) => {
          acc.caloriesBurned += d.caloriesBurned;
          acc.caloriesEaten += d.caloriesEaten;
          acc.workoutMinutes += d.workoutMinutes;
          return acc;
        },
        { caloriesBurned: 0, caloriesEaten: 0, workoutMinutes: 0 },
      ),
      weights: weights.map((w) => ({
        date: w.loggedAt.toISOString().slice(0, 10),
        weight: Number(w.weight),
        bmi: w.bmi ? Number(w.bmi) : null,
      })),
    };
  },

  async monthly(userId: string) {
    const { from } = rangeForDays(30);
    const [workouts, meals] = await Promise.all([
      prisma.workout.groupBy({
        by: ['category'],
        where: { userId, createdAt: { gte: from } },
        _sum: { duration: true, caloriesBurned: true },
        _count: { _all: true },
      }),
      prisma.meal.groupBy({
        by: ['mealType'],
        where: { userId, createdAt: { gte: from } },
        _sum: { calories: true, protein: true, carbs: true, fats: true },
        _count: { _all: true },
      }),
    ]);
    return {
      workoutByCategory: workouts.map((w) => ({
        category: w.category,
        totalMinutes: w._sum.duration ?? 0,
        totalCalories: w._sum.caloriesBurned ?? 0,
        count: w._count._all,
      })),
      mealsByType: meals.map((m) => ({
        mealType: m.mealType,
        calories: m._sum.calories ?? 0,
        protein: Number(m._sum.protein ?? 0),
        carbs: Number(m._sum.carbs ?? 0),
        fats: Number(m._sum.fats ?? 0),
        count: m._count._all,
      })),
    };
  },

  async goals(userId: string) {
    // Simple example goals: 5 workouts/week, 2200 cal/day budget
    const { from } = rangeForDays(7);
    const [workoutCount, mealAgg] = await Promise.all([
      prisma.workout.count({ where: { userId, createdAt: { gte: from } } }),
      prisma.meal.aggregate({
        where: { userId, createdAt: { gte: from } },
        _sum: { calories: true },
      }),
    ]);
    const workoutGoal = 5;
    const calorieDailyGoal = 2200;
    const calorieWeeklyGoal = calorieDailyGoal * 7;
    const calories = mealAgg._sum.calories ?? 0;
    return {
      workouts: {
        completed: workoutCount,
        goal: workoutGoal,
        percent: Math.min(100, Math.round((workoutCount / workoutGoal) * 100)),
      },
      calories: {
        consumed: calories,
        goal: calorieWeeklyGoal,
        percent: Math.min(100, Math.round((calories / calorieWeeklyGoal) * 100)),
      },
    };
  },
};
