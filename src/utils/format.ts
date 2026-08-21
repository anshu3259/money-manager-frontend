import type { PaymentMethod, TransactionType } from '@/types/transaction';

export function formatCurrency(value: number | string | null | undefined, currency = 'USD'): string {
  const num = typeof value === 'number' && !isNaN(value) ? value : Number(value) || 0;
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      maximumFractionDigits: 2,
    }).format(num);
  } catch {
    return `$${num.toFixed(2)}`;
  }
}

export function formatCompact(value: number | string | null | undefined, currency = 'USD'): string {
  const num = typeof value === 'number' && !isNaN(value) ? value : Number(value) || 0;
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      notation: 'compact',
      maximumFractionDigits: 1,
    }).format(num);
  } catch {
    return `$${num}`;
  }
}

export function formatDate(date: string | Date | null | undefined, opts: Intl.DateTimeFormatOptions = {}): string {
  if (!date) return '-';
  try {
    const d = typeof date === 'string' ? new Date(date) : date;
    if (!d || isNaN(d.getTime())) return typeof date === 'string' ? date : '-';
    return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: '2-digit', ...opts });
  } catch {
    return '-';
  }
}

export function formatDateTime(date: string | Date | null | undefined): string {
  if (!date) return '-';
  try {
    const d = typeof date === 'string' ? new Date(date) : date;
    if (!d || isNaN(d.getTime())) return typeof date === 'string' ? date : '-';
    return d.toLocaleString('en-US', {
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '-';
  }
}

export function relativeTime(date: string | Date | null | undefined): string {
  if (!date) return 'just now';
  try {
    const d = typeof date === 'string' ? new Date(date) : date;
    if (!d || isNaN(d.getTime())) return '-';
    const diff = Date.now() - d.getTime();
    const sec = Math.floor(diff / 1000);
    if (sec < 60) return 'just now';
    const min = Math.floor(sec / 60);
    if (min < 60) return `${min}m ago`;
    const hr = Math.floor(min / 60);
    if (hr < 24) return `${hr}h ago`;
    const day = Math.floor(hr / 24);
    if (day < 30) return `${day}d ago`;
    return formatDate(d);
  } catch {
    return '-';
  }
}


export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  CASH: 'Cash',
  CREDIT_CARD: 'Credit Card',
  DEBIT_CARD: 'Debit Card',
  BANK_TRANSFER: 'Bank Transfer',
  UPI: 'UPI',
  PAYPAL: 'PayPal',
  OTHER: 'Other',
};

export const TRANSACTION_TYPE_LABELS: Record<TransactionType, string> = {
  INCOME: 'Income',
  EXPENSE: 'Expense',
};

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function classNames(...args: (string | false | undefined | null)[]) {
  return args.filter(Boolean).join(' ');
}

export function toSafeArray<T>(data: unknown): T[] {
  if (!data) return [];
  if (Array.isArray(data)) return data as T[];
  if (typeof data === 'object') {
    const obj = data as Record<string, unknown>;
    if (Array.isArray(obj.content)) return obj.content as T[];
    if (Array.isArray(obj.data)) return obj.data as T[];
    return Object.entries(obj).map(([key, val]) => {
      if (typeof val === 'object' && val !== null) {
        return { name: key, label: key, ...val } as T;
      }
      const num = typeof val === 'number' ? val : Number(val) || 0;
      return { name: key, label: key, value: num, amount: num } as unknown as T;
    });
  }
  return [];
}

