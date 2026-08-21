export interface DashboardSummary {
  totalIncome: number;
  totalExpense: number;
  totalSavings: number;
  budgetUtilization: number;
  transactionCount: number;
  savingsRate: number;
}

export interface RecentTransaction {
  id: string;
  title: string;
  amount: number;
  type: 'INCOME' | 'EXPENSE';
  date: string;
  category: string;
  categoryColor: string;
  paymentMethod: string;
}

export interface TopCategory {
  id: string;
  name: string;
  color: string;
  icon: string;
  amount: number;
  percentage: number;
  count: number;
}

export interface ChartPoint {
  label: string;
  income?: number;
  expense?: number;
  amount?: number;
  value?: number;
}

export interface CategoryChartPoint {
  name: string;
  value: number;
  color: string;
}

export interface PaymentMethodChartPoint {
  name?: string;
  value?: number;
  paymentMethod?: string;
  label?: string;
  amount?: number;
}

export interface DailyExpensePoint {
  date?: string;
  amount?: number;
  label?: string;
  value?: number;
}

export interface HealthScore {
  score: number;
  rating: 'EXCELLENT' | 'GOOD' | 'FAIR' | 'POOR';
  factors: {
    savingsRate: number;
    budgetAdherence: number;
    expenseStability: number;
    incomeStability: number;
  };
  recommendation: string;
}
