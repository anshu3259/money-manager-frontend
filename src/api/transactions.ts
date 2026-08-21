import { api } from './client';
import { toSafeArray } from '@/utils/format';
import type { Page, Transaction, TransactionInput, TransactionFilters } from '@/types/transaction';

function buildParams(filters: TransactionFilters) {
  const params: Record<string, string> = {};

  if (filters.search && filters.search.trim()) {
    const s = filters.search.trim();
    params.search = s;
    params.keyword = s;
  }

  if (filters.type && filters.type !== 'ALL') {
    params.type = filters.type;
  }

  if (filters.paymentMethod && filters.paymentMethod !== 'ALL') {
    params.paymentMethod = filters.paymentMethod;
  }

  if (filters.categoryId && filters.categoryId !== 'ALL') {
    const validCatId = sanitizeCategoryId(filters.categoryId);
    if (validCatId !== null) {
      params.categoryId = String(validCatId);
    }
  }

  if (filters.startDate) params.startDate = filters.startDate;
  if (filters.endDate) params.endDate = filters.endDate;

  // Spring Boot Pageable requires 0-indexed page
  const pageIndex = Math.max(0, (filters.page !== undefined ? Number(filters.page) - 1 : 0));
  const pageSize = Number(filters.size) || 10;
  params.page = String(pageIndex);
  params.size = String(pageSize);

  if (filters.sortBy) {
    const sortDir = filters.sortDir || 'desc';
    params.sort = `${filters.sortBy},${sortDir}`;
    params.sortBy = filters.sortBy;
    params.sortDir = sortDir;
  }

  return params;
}

export function sanitizeCategoryId(id?: string | number | null): string | number | null {
  if (id === undefined || id === null) return null;
  const str = String(id).trim();
  if (!str) return null;

  // Fallback / synthetic frontend IDs (e.g., 'cat-salary', 'cat-food', 'temp-123')
  if (str.startsWith('cat-') || str.startsWith('temp-')) {
    return null;
  }

  // Numeric database ID (Long / Integer)
  if (/^\d+$/.test(str)) {
    const num = Number(str);
    return isNaN(num) ? null : num;
  }

  // Standard UUID
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  if (uuidRegex.test(str)) {
    return str;
  }

  return null;
}

function parsePageResponse(data: unknown, requestedPage: number, requestedSize: number): Page<Transaction> {
  if (Array.isArray(data)) {
    const allItems = toSafeArray<Transaction>(data);
    const start = (requestedPage - 1) * requestedSize;
    const paginatedContent = allItems.slice(start, start + requestedSize);
    return {
      content: paginatedContent.length > 0 || allItems.length === 0 ? paginatedContent : allItems,
      totalElements: allItems.length,
      totalPages: Math.max(1, Math.ceil(allItems.length / requestedSize)),
      page: requestedPage,
      size: requestedSize,
      number: requestedPage - 1,
      first: requestedPage === 1,
      last: requestedPage >= Math.ceil(allItems.length / requestedSize),
      empty: allItems.length === 0,
    };
  }
  const obj = (data && typeof data === 'object' ? data : {}) as Record<string, unknown>;
  const content = toSafeArray<Transaction>(obj.content ?? data);
  return {
    content,
    totalElements: Number(obj.totalElements ?? content.length),
    totalPages: Number(obj.totalPages ?? 1),
    page: Number(obj.page ?? (obj.number !== undefined ? Number(obj.number) + 1 : requestedPage)),
    size: Number(obj.size ?? requestedSize),
    number: Number(obj.number ?? requestedPage - 1),
    first: Boolean(obj.first ?? (requestedPage === 1)),
    last: Boolean(obj.last ?? true),
    empty: content.length === 0,
  };
}

export const transactionApi = {
  list: async (filters: TransactionFilters = {}): Promise<Page<Transaction>> => {
    const requestedPage = filters.page || 1;
    const requestedSize = filters.size || 10;

    // 1. Primary Attempt: GET /api/transactions with standard Spring Boot Pageable params
    try {
      const r = await api.get('/api/transactions', { params: buildParams(filters) });
      return parsePageResponse(r.data, requestedPage, requestedSize);
    } catch (err1) {
      console.warn('GET /api/transactions with params failed, attempting fallback endpoints:', err1);
    }

    // 2. Fallback Attempt: GET /api/transactions/all
    try {
      const rAll = await api.get('/api/transactions/all');
      return parsePageResponse(rAll.data, requestedPage, requestedSize);
    } catch (err2) {
      console.warn('GET /api/transactions/all fallback failed, attempting parameter-less /api/transactions:', err2);
    }

    // 3. Fallback Attempt: GET /api/transactions without params
    try {
      const rPlain = await api.get('/api/transactions');
      return parsePageResponse(rPlain.data, requestedPage, requestedSize);
    } catch (err3) {
      console.error('All transaction fetch attempts failed, returning safe empty page:', err3);
    }

    // 4. Ultimate Safe State
    return {
      content: [],
      totalElements: 0,
      totalPages: 1,
      page: requestedPage,
      size: requestedSize,
      number: requestedPage - 1,
      first: true,
      last: true,
      empty: true,
    };
  },

  all: (filters: Omit<TransactionFilters, 'page' | 'size'> = {}) =>
    api.get('/api/transactions/all', { params: buildParams(filters) }).then((r) => toSafeArray<Transaction>(r.data)),
  get: (id: string) => api.get<Transaction>(`/api/transactions/${id}`).then((r) => r.data),
  create: (data: TransactionInput) => {
    const validCategoryId = sanitizeCategoryId(data.categoryId);
    const payload: Record<string, unknown> = {
      title: data.title,
      amount: Number(data.amount),
      type: data.type,
      date: data.date,
      transactionDate: data.date,
      paymentMethod: data.paymentMethod,
      description: data.description || '',
      note: data.description || '',
    };
    if (validCategoryId !== null) {
      payload.categoryId = validCategoryId;
      payload.category = { id: validCategoryId };
    }
    if (data.categoryName) {
      payload.categoryName = data.categoryName;
    }
    return api.post<Transaction>('/api/transactions', payload).then((r) => r.data);
  },
  update: (id: string, data: TransactionInput) => {
    const validCategoryId = sanitizeCategoryId(data.categoryId);
    const payload: Record<string, unknown> = {
      title: data.title,
      amount: Number(data.amount),
      type: data.type,
      date: data.date,
      transactionDate: data.date,
      paymentMethod: data.paymentMethod,
      description: data.description || '',
      note: data.description || '',
    };
    if (validCategoryId !== null) {
      payload.categoryId = validCategoryId;
      payload.category = { id: validCategoryId };
    }
    if (data.categoryName) {
      payload.categoryName = data.categoryName;
    }
    return api.put<Transaction>(`/api/transactions/${id}`, payload).then((r) => r.data);
  },
  remove: (id: string) => api.delete(`/api/transactions/${id}`).then((r) => r.data),
};



