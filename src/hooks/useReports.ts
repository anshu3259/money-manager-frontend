import { useQuery } from '@tanstack/react-query';
import { reportApi } from '@/api/reports';
import type { ReportFilters } from '@/types/report';

export const reportKeys = {
  all: ['reports'] as const,
  monthly: (f: ReportFilters) => [...reportKeys.all, 'monthly', f] as const,
  yearly: (f: ReportFilters) => [...reportKeys.all, 'yearly', f] as const,
  category: (f: ReportFilters) => [...reportKeys.all, 'category', f] as const,
  payment: (f: ReportFilters) => [...reportKeys.all, 'payment', f] as const,
  cashflow: (f: ReportFilters) => [...reportKeys.all, 'cashflow', f] as const,
};

export function useMonthlyReport(filters: ReportFilters) {
  return useQuery({ queryKey: reportKeys.monthly(filters), queryFn: () => reportApi.monthly(filters) });
}
export function useYearlyReport(filters: ReportFilters) {
  return useQuery({ queryKey: reportKeys.yearly(filters), queryFn: () => reportApi.yearly(filters) });
}
export function useCategoryReport(filters: ReportFilters) {
  return useQuery({ queryKey: reportKeys.category(filters), queryFn: () => reportApi.category(filters) });
}
export function usePaymentReport(filters: ReportFilters) {
  return useQuery({ queryKey: reportKeys.payment(filters), queryFn: () => reportApi.paymentMethod(filters) });
}
export function useCashflowReport(filters: ReportFilters) {
  return useQuery({ queryKey: reportKeys.cashflow(filters), queryFn: () => reportApi.cashflow(filters) });
}
