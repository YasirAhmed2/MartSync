import pino from 'pino';

export function createLogger(level: string, nodeEnv: string) {
  return pino({
    level: nodeEnv === 'test' ? 'silent' : level,
    redact: {
      paths: [
        'req.headers.authorization',
        'req.headers.cookie',
        'password',
        'token',
        'accessToken',
        'refreshToken',
      ],
      censor: '[REDACTED]',
    },
    base: {
      service: 'martsync-api',
    },
  });
}

export type AppLogger = ReturnType<typeof createLogger>;
