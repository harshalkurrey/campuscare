// Standard API Response Envelope from Backend
export interface ApiResponse<T> {
  success: boolean;
  timestamp: string;
  requestId?: string;
  data: T;
  message?: string;
}

export interface ApiErrorDetail {
  field?: string;
  rejectedValue?: unknown;
  reason: string;
}

export interface ApiErrorResponse {
  success: false;
  timestamp: string;
  requestId?: string;
  errorCode: string;
  message: string;
  errors?: ApiErrorDetail[];
}

export interface HealthCheckData {
  status: 'UP' | 'DOWN' | 'DEGRADED';
  version: string;
  timestamp: string;
  environment: string;
  services: {
    database: {
      status: 'UP' | 'DOWN';
      details?: string;
    };
    redis: {
      status: 'UP' | 'DOWN';
      details?: string;
    };
  };
}
