import api from './api';
import type { DailyActivitySummary } from '@/types';

export const activityService = {
  // Get daily activity summary
  async getDailyActivitySummary(computerName: string, date?: string): Promise<DailyActivitySummary> {
    const response = await api.get('/api/activity/summary', {
      params: {
        computer_name: computerName,
        date: date || new Date().toISOString().split('T')[0],
      },
    });
    return response.data;
  },
};
