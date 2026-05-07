/**
 * Activity simulator - publishes synthetic events to Kafka.
 * Run with: pnpm kafka:producer USER_ID
 */
import { publishActivity, disconnectProducer } from './producer';

const userId = process.argv[2];
if (!userId) {
  // eslint-disable-next-line no-console
  console.error('Usage: tsx producer.simulator.ts <userId>');
  process.exit(1);
}

const types = ['steps', 'heart_rate', 'calories', 'distance'] as const;

function randomFor(t: (typeof types)[number]): number {
  switch (t) {
    case 'steps':
      return Math.floor(Math.random() * 30) + 5;
    case 'heart_rate':
      return Math.floor(Math.random() * 60) + 70;
    case 'calories':
      return Math.round((Math.random() * 5 + 1) * 10) / 10;
    case 'distance':
      return Math.round(Math.random() * 50) / 1000;
  }
}

async function tick() {
  const t = types[Math.floor(Math.random() * types.length)];
  await publishActivity({ userId, activityType: t, value: randomFor(t) });
  // eslint-disable-next-line no-console
  console.log(`[sim] ${t}`);
}

const interval = setInterval(() => {
  tick().catch((err) => console.error(err));
}, 1500);

process.on('SIGINT', async () => {
  clearInterval(interval);
  await disconnectProducer();
  process.exit(0);
});
