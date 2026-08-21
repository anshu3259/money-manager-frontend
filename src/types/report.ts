export interface MonthlyReport {
  month?: string;
  label?: string;
  income?: number;
  expense?: number;
  savings?: number;
  savingsRate?: number;
  amount?: number;
}

export interface YearlyReport {
  year?: string;
  income?: number;
  expense?: number;
  savings?: number;
  savingsRate?: number;
  monthly?: MonthlyReport[];
}

export interface CategoryReport {
  categoryName?: string;
  name?: string;
  color?: string;
  totalAmount?: number;
  amount?: number;
  value?: number;
  transactionCount?: number;
  percentage?: number;
}

export interface PaymentReport {
  paymentMethod?: string;
  name?: string;
  totalAmount?: number;
  amount?: number;
  value?: number;
  transactionCount?: number;
  percentage?: number;
}

export interface CashflowReport {
  date?: string;
  label?: string;
  inflow?: number;
  outflow?: number;
  net?: number;
  cumulative?: number;
}

export interface ReportFilters {
  startDate?: string;
  endDate?: string;
  year?: number;
  month?: number;
}
