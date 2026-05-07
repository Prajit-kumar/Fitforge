import { prisma } from '../prisma/client';
import { Forbidden, NotFound } from '../utils/AppError';
import { computeBmi } from '../utils/bmi';

export const weightService = {
  async create(userId: string, data: { weight: number; loggedAt?: string }) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { height: true },
    });
    const bmi = computeBmi(data.weight, Number(user?.height ?? 0));
    const log = await prisma.weightLog.create({
      data: {
        userId,
        weight: data.weight,
        bmi: bmi ?? undefined,
        loggedAt: data.loggedAt ? new Date(data.loggedAt) : new Date(),
      },
    });
    // Keep latest weight on user record
    await prisma.user.update({
      where: { id: userId },
      data: { weight: data.weight },
    });
    return log;
  },

  async list(userId: string, q: any) {
    const where: any = { userId };
    if (q.from || q.to) {
      where.loggedAt = {};
      if (q.from) where.loggedAt.gte = new Date(q.from);
      if (q.to) where.loggedAt.lte = new Date(q.to);
    }
    const [items, total] = await Promise.all([
      prisma.weightLog.findMany({
        where,
        orderBy: { loggedAt: 'desc' },
        skip: (q.page - 1) * q.pageSize,
        take: q.pageSize,
      }),
      prisma.weightLog.count({ where }),
    ]);
    return { items, total, page: q.page, pageSize: q.pageSize };
  },

  async remove(userId: string, id: string) {
    const log = await prisma.weightLog.findUnique({ where: { id } });
    if (!log) throw NotFound('Weight log not found');
    if (log.userId !== userId) throw Forbidden();
    await prisma.weightLog.delete({ where: { id } });
  },
};
