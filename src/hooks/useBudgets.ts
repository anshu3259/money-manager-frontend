import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { budgetApi } from '@/api/budgets';
import type { BudgetInput } from '@/types/budget';
import { toast } from 'sonner';
import { getErrorMessage } from '@/api/client';

export const budgetKeys = {
  all: ['budgets'] as const,
  list: () => [...budgetKeys.all, 'list'] as const,
  current: () => [...budgetKeys.all, 'current'] as const,
  dashboard: () => [...budgetKeys.all, 'dashboard'] as const,
  summary: () => [...budgetKeys.all, 'summary'] as const,
  alerts: () => [...budgetKeys.all, 'alerts'] as const,
};

export function useBudgets() {
  return useQuery({ queryKey: budgetKeys.list(), queryFn: budgetApi.list });
}
export function useCurrentBudgets() {
  return useQuery({ queryKey: budgetKeys.current(), queryFn: budgetApi.current });
}
export function useBudgetDashboard() {
  return useQuery({ queryKey: budgetKeys.dashboard(), queryFn: budgetApi.dashboard });
}
export function useBudgetSummary() {
  return useQuery({ queryKey: budgetKeys.summary(), queryFn: budgetApi.summary });
}
export function useBudgetAlerts() {
  return useQuery({ queryKey: budgetKeys.alerts(), queryFn: budgetApi.alerts });
}

export function useCreateBudget() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: budgetApi.create,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: budgetKeys.all });
      qc.invalidateQueries({ queryKey: ['dashboard'] });
      toast.success('Budget created');
    },
    onError: (e) => toast.error(getErrorMessage(e, 'Failed to create budget')),
  });
}
export function useUpdateBudget() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: BudgetInput }) => budgetApi.update(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: budgetKeys.all });
      qc.invalidateQueries({ queryKey: ['dashboard'] });
      toast.success('Budget updated');
    },
    onError: (e) => toast.error(getErrorMessage(e, 'Failed to update budget')),
  });
}
export function useDeleteBudget() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: budgetApi.remove,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: budgetKeys.all });
      qc.invalidateQueries({ queryKey: ['dashboard'] });
      toast.success('Budget deleted');
    },
    onError: (e) => toast.error(getErrorMessage(e, 'Failed to delete budget')),
  });
}
