import { Router, type Request, type Response } from 'express';
import type { ApiSuccessResponse, HealthCheckData } from '@martsync/shared';
import type { AppEnv } from '../config/env.js';

export function createHealthRouter(env: AppEnv): Router {
  const router = Router();

  router.get('/', (_req: Request, res: Response<ApiSuccessResponse<HealthCheckData>>) => {
    const requestId =
      typeof res.locals['requestId'] === 'string' ? res.locals['requestId'] : undefined;

    res.status(200).json({
      success: true,
      data: {
        status: 'ok',
        service: 'martsync-api',
        environment: env.NODE_ENV,
        timestamp: new Date().toISOString(),
        uptimeSeconds: Math.round(process.uptime()),
        database: env.DATABASE_URL ? 'unconfigured_in_phase_1' : 'not_configured',
      },
      ...(requestId ? { requestId } : {}),
    });
  });

  return router;
}
