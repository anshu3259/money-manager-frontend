import { api } from './client';
import { toSafeArray } from '@/utils/format';
import type {
  MonthlyReport,
  YearlyReport,
  CategoryReport,
  PaymentReport,
  CashflowReport,
  ReportFilters,
} from '@/types/report';

function params(filters: ReportFilters) {
  const p: Record<string, string> = {};
  Object.entries(filters).forEach(([k, v]) => {
    if (v !== undefined && v !== '') p[k] = String(v);
  });
  return p;
}

export const reportApi = {
  monthly: (filters: ReportFilters = {}) =>
    api.get('/api/reports/monthly', { params: params(filters) }).then((r) => toSafeArray<MonthlyReport>(r.data)),
  yearly: (filters: ReportFilters = {}) =>
    api.get<YearlyReport>('/api/reports/yearly', { params: params(filters) }).then((r) => {
      const data = r.data;
      if (data && typeof data === 'object') {
        return {
          ...data,
          monthly: toSafeArray(data.monthly),
        };
      }
      return data;
    }),
  category: (filters: ReportFilters = {}) =>
    api.get('/api/reports/category', { params: params(filters) }).then((r) => toSafeArray<CategoryReport>(r.data)),
  paymentMethod: (filters: ReportFilters = {}) =>
    api.get('/api/reports/payment-method', { params: params(filters) }).then((r) => toSafeArray<PaymentReport>(r.data)),
  cashflow: (filters: ReportFilters = {}) =>
    api.get('/api/reports/cashflow', { params: params(filters) }).then((r) => toSafeArray<CashflowReport>(r.data)),
  exportPdf: (filters: ReportFilters = {}) =>
    api.get('/api/reports/export/pdf', { params: params(filters), responseType: 'blob' }).then((r) => r.data),
  exportExcel: (filters: ReportFilters = {}) =>
    api.get('/api/reports/export/excel', { params: params(filters), responseType: 'blob' }).then((r) => r.data),
  exportCsv: (filters: ReportFilters = {}) =>
    api.get('/api/reports/export/csv', { params: params(filters), responseType: 'blob' }).then((r) => r.data),
};

