import type { TransactionType } from './transaction';

export interface Budget {
  id: string;
  categoryId: string;
  category?: {
    id: string;
    name: string;
    color: string;
    icon: string;
    type: TransactionType;
  };
  categoryName?: string;
  amount: number;
  spent: number;
  period: string;
  startDate: string;
  endDate: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface BudgetInput {
  categoryId: string;
  amount: number;
  period: string;
  startDate: string;
  endDate: string;
}

export interface BudgetProgress {
  budgetId: string;
  amount: number;
  spent: number;
  remaining: number;
  percentage: number;
  status: 'ON_TRACK' | 'WARNING' | 'EXCEEDED';
}

export interface BudgetAlert {
  id: string;
  budgetId: string;
  categoryName: string;
  message: string;
  severity: 'INFO' | 'WARNING' | 'CRITICAL';
  percentage: number;
}

export interface BudgetSummary {
  totalBudget: number;
  totalSpent: number;
  totalRemaining: number;
  utilization: number;
  activeBudgets: number;
  exceededBudgets: number;
  warningBudgets: number;
}
