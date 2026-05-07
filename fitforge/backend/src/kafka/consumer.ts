import { kafka } from './client';
import { env } from '../config/env';
import { activityService, ActivityEvent } from '../services/activity.service';
import { broadcastToUser } from './wsServer';

const SEEN = new Set<string>();
const SEEN_MAX = 5000;

function dedupeKey(e: ActivityEvent): string {
  return `${e.userId}:${e.activityType}:${e.recordedAt ?? ''}:${e.value}`;
}

export async function startKafkaConsumer() {
  const consumer = kafka.consumer({ groupId: env.kafka.groupId });
  await consumer.connect();
  await consumer.subscribe({ topic: env.kafka.activityTopic, fromBeginning: false });

  await consumer.run({
    eachMessage: async ({ message }) => {
      if (!message.value) return;
      let event: ActivityEvent;
      try {
        event = JSON.parse(message.value.toString());
      } catch {
        return;
      }
      const key = dedupeKey(event);
      if (SEEN.has(key)) return;
      SEEN.add(key);
      if (SEEN.size > SEEN_MAX) {
        const first = SEEN.values().next().value;
        if (first !== undefined) SEEN.delete(first);
      }

      try {
        const stored = await activityService.store(event);
        broadcastToUser(event.userId, {
          type: 'activity',
          payload: {
            id: stored.id,
            activityType: stored.activityType,
            value: Number(stored.value),
            recordedAt: stored.recordedAt,
          },
        });
      } catch (err) {
        // eslint-disable-next-line no-console
        console.error('[kafka] failed to process message', err);
      }
    },
  });

  // eslint-disable-next-line no-console
  console.log(`[kafka] consumer subscribed to topic "${env.kafka.activityTopic}"`);
}
