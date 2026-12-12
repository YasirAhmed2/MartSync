import { createApp } from './app.js';
import { getEnv } from './config/env.js';
import { createLogger } from './config/logger.js';

const env = getEnv();
const logger = createLogger(env.LOG_LEVEL, env.NODE_ENV);
const app = createApp(env);

if (!env.DATABASE_URL) {
  logger.warn(
    'DATABASE_URL is not configured in local .env; database-backed endpoints will be enabled in Phase 2.',
  );
}

const server = app.listen(env.API_PORT, () => {
  logger.info(
    {
      port: env.API_PORT,
      environment: env.NODE_ENV,
      allowedOrigins: env.allowedOrigins,
    },
    'MartSync API server listening',
  );
});

function shutdown(signal: string): void {
  logger.info({ signal }, 'Shutting down MartSync API server');
  server.close((err) => {
    if (err) {
      logger.error({ err }, 'Error while closing HTTP server');
      process.exit(1);
    }
    process.exit(0);
  });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
