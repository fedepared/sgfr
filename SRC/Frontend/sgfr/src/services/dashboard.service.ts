import apiClient from './api.service';
import type { DashboardMetrics, DashboardMetricsResponse } from '../interfaces';

export const dashboardService = {
  async getMetrics(): Promise<DashboardMetrics> {
    const response = await apiClient.get<DashboardMetricsResponse>('/dashboard/metrics');
    return response.data.data;
  },
};
