import { api } from './client';
import { toSafeArray } from '@/utils/format';
import type {
  DashboardSummary,
  RecentTransaction,
  TopCategory,
  ChartPoint,
  CategoryChartPoint,
  PaymentMethodChartPoint,
  DailyExpensePoint,
  HealthScore,
} from '@/types/dashboard';

export const dashboardApi = {
  summary: () => api.get<DashboardSummary>('/api/dashboard/summary').then((r) => r.data),
  recentTransactions: () =>
    api.get('/api/dashboard/recent-transactions').then((r) => toSafeArray<RecentTransaction>(r.data)),
  topExpenseCategories: () =>
    api.get('/api/dashboard/top-expense-categories').then((r) => toSafeArray<TopCategory>(r.data)),
  topIncomeCategories: () =>
    api.get('/api/dashboard/top-income-categories').then((r) => toSafeArray<TopCategory>(r.data)),
  monthlyIncomeExpense: () =>
    api.get('/api/dashboard/charts/monthly-income-expense').then((r) => toSafeArray<ChartPoint>(r.data)),
  expenseByCategory: () =>
    api.get('/api/dashboard/charts/expense-by-category').then((r) => toSafeArray<CategoryChartPoint>(r.data)),
  incomeByCategory: () =>
    api.get('/api/dashboard/charts/income-by-category').then((r) => toSafeArray<CategoryChartPoint>(r.data)),
  paymentMethod: () =>
    api.get('/api/dashboard/charts/payment-method').then((r) => toSafeArray<PaymentMethodChartPoint>(r.data)),
  trend: () => api.get('/api/dashboard/charts/trend').then((r) => toSafeArray<ChartPoint>(r.data)),
  dailyExpense: () =>
    api.get('/api/dashboard/charts/daily-expense').then((r) => toSafeArray<DailyExpensePoint>(r.data)),
  healthScore: () => api.get<HealthScore>('/api/dashboard/health-score').then((r) => r.data),
};

