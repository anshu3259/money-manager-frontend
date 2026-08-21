import { api } from './client';
import { toSafeArray } from '@/utils/format';
import { sanitizeCategoryId } from './transactions';
import type { Budget, BudgetInput, BudgetProgress, BudgetAlert, BudgetSummary } from '@/types/budget';

export const budgetApi = {
  list: () => api.get('/api/budgets').then((r) => toSafeArray<Budget>(r.data)),
  current: () => api.get('/api/budgets/current').then((r) => toSafeArray<Budget>(r.data)),
  dashboard: () => api.get('/api/budgets/dashboard').then((r) => toSafeArray<Budget>(r.data)),
  summary: () => api.get<BudgetSummary>('/api/budgets/summary').then((r) => r.data),
  alerts: () => api.get('/api/budgets/alerts').then((r) => toSafeArray<BudgetAlert>(r.data)),
  progress: (id: string) => api.get<BudgetProgress>(`/api/budgets/${id}/progress`).then((r) => r.data),
  create: (data: BudgetInput) => {
    const validCategoryId = sanitizeCategoryId(data.categoryId);
    const payload: Record<string, unknown> = {
      ...data,
      amount: Number(data.amount),
    };
    if (validCategoryId !== null) {
      payload.categoryId = validCategoryId;
      payload.category = { id: validCategoryId };
    } else {
      delete payload.categoryId;
    }
    return api.post<Budget>('/api/budgets', payload).then((r) => r.data);
  },
  update: (id: string, data: BudgetInput) => {
    const validCategoryId = sanitizeCategoryId(data.categoryId);
    const payload: Record<string, unknown> = {
      ...data,
      amount: Number(data.amount),
    };
    if (validCategoryId !== null) {
      payload.categoryId = validCategoryId;
      payload.category = { id: validCategoryId };
    } else {
      delete payload.categoryId;
    }
    return api.put<Budget>(`/api/budgets/${id}`, payload).then((r) => r.data);
  },
  remove: (id: string) => api.delete(`/api/budgets/${id}`).then((r) => r.data),
};



