import api from './api';
import type { DashboardStats, Agent, ApiResponse } from '@/types';

export const dashboardService = {
  async getStats(): Promise<DashboardStats> {
    const response = await api.get<ApiResponse<DashboardStats>>('/api/dashboard/stats');
    return response.data.data;
  },

  async getActiveAgents(): Promise<Agent[]> {
    const response = await api.get<ApiResponse<Agent[]>>('/api/dashboard/active-now');
    return response.data.data;
  },
};
