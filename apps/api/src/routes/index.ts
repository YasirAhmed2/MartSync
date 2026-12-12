import { Router } from 'express';
import type { AppEnv } from '../config/env.js';
import { createHealthRouter } from './health.routes.js';

export function createApiV1Router(env: AppEnv): Router {
  const router = Router();

  router.use('/health', createHealthRouter(env));

  return router;
}
