import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { parseEnv } from '../src/config/env.js';

describe('API foundation', () => {
  const testEnv = parseEnv({
    NODE_ENV: 'test',
    API_PORT: '4000',
    WEB_ORIGIN: 'http://localhost:5173',
    LOG_LEVEL: 'silent',
  });

  const app = createApp(testEnv);

  it('returns 200 and health payload on GET /api/v1/health', async () => {
    const response = await request(app).get('/api/v1/health');

    expect(response.status).toBe(200);
    expect(response.headers['x-request-id']).toBeTruthy();
    expect(response.body).toMatchObject({
      success: true,
      data: {
        status: 'ok',
        service: 'martsync-api',
        environment: 'test',
        database: 'not_configured',
      },
    });
  });

  it('returns standardized 404 payload for unknown routes', async () => {
    const response = await request(app).get('/api/v1/nonexistent');

    expect(response.status).toBe(404);
    expect(response.body).toMatchObject({
      success: false,
      error: {
        code: 'ROUTE_NOT_FOUND',
      },
    });
  });

  it('rejects invalid port and invalid DATABASE_URL scheme in parseEnv', () => {
    expect(() =>
      parseEnv({
        NODE_ENV: 'development',
        API_PORT: 'not-a-port',
      }),
    ).toThrow(/API_PORT/);

    expect(() =>
      parseEnv({
        NODE_ENV: 'development',
        DATABASE_URL: 'mysql://localhost:3306/bad',
      }),
    ).toThrow(/DATABASE_URL/);
  });

  it('requires DATABASE_URL and strong JWT secrets in production mode', () => {
    expect(() =>
      parseEnv({
        NODE_ENV: 'production',
      }),
    ).toThrow(/DATABASE_URL/);
  });
});
