export const API_PREFIX = '/api/v1';

export const ROLES = ['HEAD_OFFICE_ADMIN', 'BRANCH_MANAGER', 'STOREKEEPER', 'CASHIER'] as const;

export type UserRole = (typeof ROLES)[number];

export const BRANCH_TYPES = ['OUTLET', 'WAREHOUSE'] as const;
export type BranchType = (typeof BRANCH_TYPES)[number];

export interface HealthCheckData {
  status: 'ok';
  service: string;
  environment: string;
  timestamp: string;
  uptimeSeconds: number;
  database: 'not_configured' | 'connected' | 'unconfigured_in_phase_1';
}

export interface ApiSuccessResponse<T> {
  success: true;
  data: T;
  requestId?: string;
}

export interface ApiErrorDetail {
  field?: string;
  message: string;
}

export interface ApiErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    details?: ApiErrorDetail[];
  };
  requestId?: string;
}
