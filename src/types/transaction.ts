export type TransactionType = 'INCOME' | 'EXPENSE';

export type PaymentMethod =
  | 'CASH'
  | 'CREDIT_CARD'
  | 'DEBIT_CARD'
  | 'BANK_TRANSFER'
  | 'UPI'
  | 'PAYPAL'
  | 'OTHER';

export interface Category {
  id: string;
  name: string;
  type: TransactionType;
  color: string;
  icon: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Transaction {
  id: string;
  title: string;
  description?: string;
  amount: number;
  type: TransactionType;
  date: string;
  category?: Category;
  categoryId?: string;
  categoryName?: string;
  categoryColor?: string;
  paymentMethod: PaymentMethod;
  createdAt?: string;
  updatedAt?: string;
}

export interface TransactionInput {
  title: string;
  description?: string;
  amount: number;
  type: TransactionType;
  date: string;
  categoryId?: string | number | null;
  categoryName?: string;
  category?: Partial<Category> | null;
  paymentMethod: PaymentMethod;
}


export interface TransactionFilters {
  search?: string;
  type?: TransactionType | 'ALL';
  categoryId?: string | 'ALL';
  paymentMethod?: PaymentMethod | 'ALL';
  startDate?: string;
  endDate?: string;
  page?: number;
  size?: number;
  sortBy?: string;
  sortDir?: 'asc' | 'desc';
}

export interface Page<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  page: number;
  size: number;
  number?: number;
  first?: boolean;
  last?: boolean;
  empty?: boolean;
}

