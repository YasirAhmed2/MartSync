import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { z } from 'zod';

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const apiEnvPath = path.resolve(currentDir, '../../.env');
const rootEnvPath = path.resolve(currentDir, '../../../../.env');

// Load package-local .env first if present, then root .env without overriding OS env vars.
for (const envPath of [apiEnvPath, rootEnvPath]) {
  if (fs.existsSync(envPath)) {
    dotenv.config({ path: envPath, quiet: true });
  }
}

const optionalNonEmptyString = z.preprocess(
  (value) => (typeof value === 'string' && value.trim() === '' ? undefined : value),
  z.string().min(1).optional(),
);

const envSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    API_PORT: z.coerce.number().int().min(1).max(65535).default(4000),
    WEB_ORIGIN: z.string().trim().min(1).default('http://localhost:5173'),
    LOG_LEVEL: z
      .enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent'])
      .default('info'),
    DATABASE_URL: optionalNonEmptyString,
    JWT_ACCESS_SECRET: optionalNonEmptyString,
    JWT_REFRESH_SECRET: optionalNonEmptyString,
    ACCESS_TOKEN_TTL: z.string().trim().min(1).default('15m'),
    REFRESH_TOKEN_TTL: z.string().trim().min(1).default('7d'),
    NEAR_EXPIRY_DAYS: z.coerce.number().int().min(1).max(3650).default(30),
    MAX_UPLOAD_MB: z.coerce.number().int().min(1).max(50).default(5),
    BUSINESS_TIMEZONE: z.string().trim().min(1).default('Asia/Karachi'),
  })
  .superRefine((data, ctx) => {
    if (
      data.DATABASE_URL &&
      !data.DATABASE_URL.startsWith('postgresql://') &&
      !data.DATABASE_URL.startsWith('postgres://')
    ) {
      ctx.addIssue({
        code: 'custom',
        path: ['DATABASE_URL'],
        message: 'DATABASE_URL must use a postgresql:// or postgres:// connection URI',
      });
    }

    if (data.NODE_ENV === 'production') {
      if (!data.DATABASE_URL) {
        ctx.addIssue({
          code: 'custom',
          path: ['DATABASE_URL'],
          message: 'DATABASE_URL is required in production',
        });
      }
      if (!data.JWT_ACCESS_SECRET || data.JWT_ACCESS_SECRET.length < 32) {
        ctx.addIssue({
          code: 'custom',
          path: ['JWT_ACCESS_SECRET'],
          message: 'JWT_ACCESS_SECRET (minimum 32 characters) is required in production',
        });
      }
      if (!data.JWT_REFRESH_SECRET || data.JWT_REFRESH_SECRET.length < 32) {
        ctx.addIssue({
          code: 'custom',
          path: ['JWT_REFRESH_SECRET'],
          message: 'JWT_REFRESH_SECRET (minimum 32 characters) is required in production',
        });
      }
    }
  });

export type AppEnv = z.infer<typeof envSchema> & {
  allowedOrigins: string[];
};

export function parseEnv(rawEnv: Record<string, string | undefined>): AppEnv {
  const result = envSchema.safeParse(rawEnv);

  if (!result.success) {
    const formatted = result.error.issues
      .map((issue) => `  - ${issue.path.join('.') || 'ENV'}: ${issue.message}`)
      .join('\n');

    throw new Error(
      `Invalid environment configuration:\n${formatted}\n` +
        'Copy .env.example to .env and configure required local values.',
    );
  }

  const allowedOrigins = result.data.WEB_ORIGIN.split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  if (allowedOrigins.length === 0) {
    throw new Error(
      'Invalid environment configuration:\n  - WEB_ORIGIN: must specify at least one origin',
    );
  }

  return {
    ...result.data,
    allowedOrigins,
  };
}

let cachedEnv: AppEnv | null = null;

export function getEnv(): AppEnv {
  if (!cachedEnv) {
    cachedEnv = parseEnv(process.env);
  }
  return cachedEnv;
}
