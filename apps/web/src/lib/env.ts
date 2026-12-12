import { z } from 'zod';

const webEnvSchema = z.object({
  VITE_API_URL: z
    .string()
    .trim()
    .url('VITE_API_URL must be a valid URL (e.g. http://localhost:4000/api/v1)')
    .default('http://localhost:4000/api/v1'),
  VITE_SOCKET_URL: z
    .string()
    .trim()
    .url('VITE_SOCKET_URL must be a valid URL (e.g. http://localhost:4000)')
    .default('http://localhost:4000'),
});

function parseWebEnv() {
  const raw = {
    VITE_API_URL: import.meta.env.VITE_API_URL || undefined,
    VITE_SOCKET_URL: import.meta.env.VITE_SOCKET_URL || undefined,
  };

  const result = webEnvSchema.safeParse(raw);
  if (!result.success) {
    const details = result.error.issues
      .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
      .join('; ');
    throw new Error(`Invalid frontend environment configuration: ${details}`);
  }

  return {
    apiBaseUrl: result.data.VITE_API_URL.replace(/\/+$/, ''),
    socketUrl: result.data.VITE_SOCKET_URL.replace(/\/+$/, ''),
  };
}

export const webEnv = parseWebEnv();
