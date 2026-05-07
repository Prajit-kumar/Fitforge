import { Producer } from 'kafkajs';
import { kafka } from './client';
import { env } from '../config/env';
import { ActivityEvent } from '../services/activity.service';

let producer: Producer | null = null;
let connecting: Promise<void> | null = null;

async function connect() {
  if (!producer) producer = kafka.producer({ allowAutoTopicCreation: true });
  if (!connecting) {
    connecting = producer.connect();
  }
  await connecting;
}

export async function publishActivity(event: ActivityEvent) {
  await connect();
  await producer!.send({
    topic: env.kafka.activityTopic,
    messages: [
      {
        key: event.userId,
        value: JSON.stringify({ ...event, recordedAt: event.recordedAt ?? new Date().toISOString() }),
      },
    ],
  });
}

export async function disconnectProducer() {
  if (producer) {
    await producer.disconnect();
    producer = null;
    connecting = null;
  }
}
