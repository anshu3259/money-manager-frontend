import { useQuery } from '@tanstack/react-query';
import { dashboardApi } from '@/api/dashboard';

export const dashboardKeys = {
  all: ['dashboard'] as const,
  summary: () => [...dashboardKeys.all, 'summary'] as const,
  recent: () => [...dashboardKeys.all, 'recent'] as const,
  topExpense: () => [...dashboardKeys.all, 'top-expense'] as const,
  topIncome: () => [...dashboardKeys.all, 'top-income'] as const,
  monthly: () => [...dashboardKeys.all, 'monthly'] as const,
  expenseCat: () => [...dashboardKeys.all, 'expense-cat'] as const,
  incomeCat: () => [...dashboardKeys.all, 'income-cat'] as const,
  payment: () => [...dashboardKeys.all, 'payment'] as const,
  trend: () => [...dashboardKeys.all, 'trend'] as const,
  daily: () => [...dashboardKeys.all, 'daily'] as const,
  health: () => [...dashboardKeys.all, 'health'] as const,
};

export function useDashboardSummary() {
  return useQuery({ queryKey: dashboardKeys.summary(), queryFn: dashboardApi.summary });
}
export function useRecentTransactions() {
  return useQuery({ queryKey: dashboardKeys.recent(), queryFn: dashboardApi.recentTransactions });
}
export function useTopExpenseCategories() {
  return useQuery({ queryKey: dashboardKeys.topExpense(), queryFn: dashboardApi.topExpenseCategories });
}
export function useTopIncomeCategories() {
  return useQuery({ queryKey: dashboardKeys.topIncome(), queryFn: dashboardApi.topIncomeCategories });
}
export function useMonthlyIncomeExpense() {
  return useQuery({ queryKey: dashboardKeys.monthly(), queryFn: dashboardApi.monthlyIncomeExpense });
}
export function useExpenseByCategory() {
  return useQuery({ queryKey: dashboardKeys.expenseCat(), queryFn: dashboardApi.expenseByCategory });
}
export function useIncomeByCategory() {
  return useQuery({ queryKey: dashboardKeys.incomeCat(), queryFn: dashboardApi.incomeByCategory });
}
export function usePaymentMethodChart() {
  return useQuery({ queryKey: dashboardKeys.payment(), queryFn: dashboardApi.paymentMethod });
}
export function useTrendChart() {
  return useQuery({ queryKey: dashboardKeys.trend(), queryFn: dashboardApi.trend });
}
export function useDailyExpense() {
  return useQuery({ queryKey: dashboardKeys.daily(), queryFn: dashboardApi.dailyExpense });
}
export function useHealthScore() {
  return useQuery({ queryKey: dashboardKeys.health(), queryFn: dashboardApi.healthScore });
}
