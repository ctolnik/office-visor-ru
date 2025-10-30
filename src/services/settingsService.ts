import api from './api';
import type { ApplicationCategory } from '@/types';

export const settingsService = {
  // Get all categories
  async getApplicationCategories(params?: {
    category?: string;
    search?: string;
    active_only?: boolean;
  }) {
    const response = await api.get<{ data: ApplicationCategory[]; total: number }>(
      '/api/settings/app-categories',
      { params }
    );
    return response.data;
  },

  // Create new category
  async createApplicationCategory(data: Omit<ApplicationCategory, 'id' | 'created_at' | 'updated_at' | 'is_active'>) {
    const response = await api.post<ApplicationCategory>('/api/settings/app-categories', data);
    return response.data;
  },

  // Update category
  async updateApplicationCategory(id: string, data: Partial<ApplicationCategory>) {
    const response = await api.put<ApplicationCategory>(`/api/settings/app-categories/${id}`, data);
    return response.data;
  },

  // Delete category
  async deleteApplicationCategory(id: string) {
    await api.delete(`/api/settings/app-categories/${id}`);
  },

  // Bulk update
  async bulkUpdateCategories(ids: string[], category: string) {
    const response = await api.post('/api/settings/app-categories/bulk-update', { ids, category });
    return response.data;
  },

  // Export
  async exportCategories(format: 'json' | 'csv') {
    const response = await api.get('/api/settings/app-categories/export', {
      params: { format },
      responseType: 'blob',
    });
    return response.data;
  },
};
