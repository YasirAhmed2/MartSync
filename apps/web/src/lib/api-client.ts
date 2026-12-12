import type { ApiErrorResponse, ApiSuccessResponse } from '@martsync/shared';
import { webEnv } from './env';

export class ApiClientError extends Error {
  public readonly status: number;
  public readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = 'ApiClientError';
    this.status = status;
    this.code = code;
  }
}

export async function apiGet<T>(path: string, signal?: AbortSignal): Promise<T> {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const response = await fetch(`${webEnv.apiBaseUrl}${normalizedPath}`, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
    },
    signal,
  });

  const payload = (await response.json()) as ApiSuccessResponse<T> | ApiErrorResponse;

  if (!response.ok || !payload.success) {
    const errorInfo = !payload.success
      ? payload.error
      : { code: 'HTTP_ERROR', message: response.statusText };
    throw new ApiClientError(response.status, errorInfo.code, errorInfo.message);
  }

  return payload.data;
}
