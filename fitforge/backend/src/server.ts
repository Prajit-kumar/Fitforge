import http from 'http';
import { createApp } from './app';
import { env } from './config/env';
import { initWebSocket } from './kafka/wsServer';
import { startKafkaConsumer } from './kafka/consumer';

async function bootstrap() {
  const app = createApp();
  const server = http.createServer(app);

  // Live activity WebSocket bridge (subscribed to Kafka consumer events)
  initWebSocket(server);

  // Kafka consumer (graceful: skip if brokers unavailable)
  startKafkaConsumer().catch((err) => {
    // eslint-disable-next-line no-console
    console.warn('[kafka] consumer failed to start (will continue without realtime):', err?.message);
  });

  server.listen(env.port, () => {
    // eslint-disable-next-line no-console
    console.log(`FitForge API listening on http://localhost:${env.port} (${env.nodeEnv})`);
  });

  const shutdown = async (signal: string) => {
    // eslint-disable-next-line no-console
    console.log(`Received ${signal}, shutting down...`);
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(1), 10_000).unref();
  };
  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

bootstrap().catch((err) => {
  // eslint-disable-next-line no-console
  console.error('Failed to start server:', err);
  process.exit(1);
});
