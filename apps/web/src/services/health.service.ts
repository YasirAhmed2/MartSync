import type { HealthCheckData } from '@martsync/shared';
import { apiGet } from '../lib/api-client';

export function fetchApiHealth(signal?: AbortSignal): Promise<HealthCheckData> {
  return apiGet<HealthCheckData>('/health', signal);
}
