import { prisma } from '../prisma/client';

export type ActivityEvent = {
  userId: string;
  activityType: 'steps' | 'heart_rate' | 'calories' | 'distance';
  value: number;
  recordedAt?: string;
};

export const activityService = {
  async store(event: ActivityEvent) {
    return prisma.activityStream.create({
      data: {
        userId: event.userId,
        activityType: event.activityType,
        value: event.value,
        recordedAt: event.recordedAt ? new Date(event.recordedAt) : new Date(),
      },
    });
  },

  async live(userId: string) {
    // Latest sample of each activity type
    const types = ['steps', 'heart_rate', 'calories', 'distance'] as const;
    const samples = await Promise.all(
      types.map((t) =>
        prisma.activityStream.findFirst({
          where: { userId, activityType: t },
          orderBy: { recordedAt: 'desc' },
        }),
      ),
    );
    return samples
      .filter(Boolean)
      .map((s) => ({
        activityType: s!.activityType,
        value: Number(s!.value),
        recordedAt: s!.recordedAt,
      }));
  },

  async history(userId: string, hours = 24, activityType?: string) {
    const from = new Date();
    from.setHours(from.getHours() - hours);
    const where: any = { userId, recordedAt: { gte: from } };
    if (activityType) where.activityType = activityType;
    return prisma.activityStream.findMany({
      where,
      orderBy: { recordedAt: 'asc' },
    });
  },
};
