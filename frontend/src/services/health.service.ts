import { apiClient } from './api.client';
import type { ApiResponse, HealthCheckData } from '../types/api.types';

export const healthService = {
  checkBackendHealth: async (): Promise<HealthCheckData> => {
    const response = await apiClient.get<ApiResponse<HealthCheckData>>('/health');
    return response.data.data;
  },
};
