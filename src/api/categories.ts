import { api } from './client';
import { toSafeArray } from '@/utils/format';
import type { Category } from '@/types/transaction';

export const categoryApi = {
  list: () => api.get('/api/categories').then((r) => toSafeArray<Category>(r.data)),
  get: (id: string) => api.get<Category>(`/api/categories/${id}`).then((r) => r.data),
  create: (data: Omit<Category, 'id' | 'createdAt' | 'updatedAt'>) =>
    api.post<Category>('/api/categories', data).then((r) => r.data),
  update: (id: string, data: Partial<Category>) =>
    api.put<Category>(`/api/categories/${id}`, data).then((r) => r.data),
  remove: (id: string) => api.delete(`/api/categories/${id}`).then((r) => r.data),
};

