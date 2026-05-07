import { prisma } from '../prisma/client';
import { Forbidden, NotFound } from '../utils/AppError';

export const mealService = {
  async create(userId: string, data: any) {
    return prisma.meal.create({ data: { ...data, userId } });
  },
  async list(userId: string, q: any) {
    const where: any = { userId };
    if (q.mealType) where.mealType = q.mealType;
    if (q.from || q.to) {
      where.createdAt = {};
      if (q.from) where.createdAt.gte = new Date(q.from);
      if (q.to) where.createdAt.lte = new Date(q.to);
    }
    const [items, total] = await Promise.all([
      prisma.meal.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (q.page - 1) * q.pageSize,
        take: q.pageSize,
      }),
      prisma.meal.count({ where }),
    ]);
    return { items, total, page: q.page, pageSize: q.pageSize };
  },
  async getById(userId: string, id: string) {
    const m = await prisma.meal.findUnique({ where: { id } });
    if (!m) throw NotFound('Meal not found');
    if (m.userId !== userId) throw Forbidden();
    return m;
  },
  async update(userId: string, id: string, data: any) {
    await this.getById(userId, id);
    return prisma.meal.update({ where: { id }, data });
  },
  async remove(userId: string, id: string) {
    await this.getById(userId, id);
    await prisma.meal.delete({ where: { id } });
  },
  async dailySummary(userId: string, date: Date) {
    const start = new Date(date);
    start.setHours(0, 0, 0, 0);
    const end = new Date(start);
    end.setDate(end.getDate() + 1);
    const meals = await prisma.meal.findMany({
      where: { userId, createdAt: { gte: start, lt: end } },
    });
    const totals = meals.reduce(
      (acc, m) => {
        acc.calories += m.calories;
        acc.protein += Number(m.protein);
        acc.carbs += Number(m.carbs);
        acc.fats += Number(m.fats);
        return acc;
      },
      { calories: 0, protein: 0, carbs: 0, fats: 0 },
    );
    return { date: start, totals, count: meals.length };
  },
};
