import cors from 'cors';
import express, { type Express } from 'express';
import { rateLimit } from 'express-rate-limit';
import helmet from 'helmet';
import { pinoHttp } from 'pino-http';
import { API_PREFIX } from '@martsync/shared';
import type { AppEnv } from './config/env.js';
import { createLogger } from './config/logger.js';
import { createErrorHandler } from './middleware/error-handler.js';
import { notFoundMiddleware } from './middleware/not-found.js';
import { requestIdMiddleware } from './middleware/request-id.js';
import { createApiV1Router } from './routes/index.js';

export function createApp(env: AppEnv): Express {
  const app = express();
  const logger = createLogger(env.LOG_LEVEL, env.NODE_ENV);

  app.disable('x-powered-by');
  app.use(requestIdMiddleware);
  app.use(
    pinoHttp({
      logger,
      customProps: (_req, res) => ({
        requestId: res.locals['requestId'],
      }),
    }),
  );
  app.use(helmet());
  app.use(
    cors({
      origin: env.allowedOrigins,
      credentials: true,
    }),
  );
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: false, limit: '1mb' }));

  app.use(
    API_PREFIX,
    rateLimit({
      windowMs: 60 * 1000,
      max: 120,
      standardHeaders: 'draft-8',
      legacyHeaders: false,
      skip: () => env.NODE_ENV === 'test',
    }),
  );

  app.use(API_PREFIX, createApiV1Router(env));

  app.use(notFoundMiddleware);
  app.use(createErrorHandler(logger, env.NODE_ENV));

  return app;
}
