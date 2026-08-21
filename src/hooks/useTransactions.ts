import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { transactionApi } from '@/api/transactions';
import type { Transaction, TransactionFilters, TransactionInput } from '@/types/transaction';
import { toast } from 'sonner';
import { getErrorMessage } from '@/api/client';

export const transactionKeys = {
  all: ['transactions'] as const,
  list: (filters: TransactionFilters) => [...transactionKeys.all, 'list', filters] as const,
};

export function useTransactions(filters: TransactionFilters) {
  return useQuery({
    queryKey: transactionKeys.list(filters),
    queryFn: () => transactionApi.list(filters),
    placeholderData: (prev) => prev,
  });
}

export function useCreateTransaction() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: transactionApi.create,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: transactionKeys.all });
      qc.invalidateQueries({ queryKey: ['dashboard'] });
      qc.invalidateQueries({ queryKey: ['budgets'] });
      qc.invalidateQueries({ queryKey: ['reports'] });
      toast.success('Transaction added');
    },
    onError: (e) => toast.error(getErrorMessage(e, 'Failed to add transaction')),
  });
}

export function useUpdateTransaction() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: TransactionInput }) => transactionApi.update(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: transactionKeys.all });
      qc.invalidateQueries({ queryKey: ['dashboard'] });
      qc.invalidateQueries({ queryKey: ['budgets'] });
      qc.invalidateQueries({ queryKey: ['reports'] });
      toast.success('Transaction updated');
    },
    onError: (e) => toast.error(getErrorMessage(e, 'Failed to update transaction')),
  });
}

export function useDeleteTransaction() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: transactionApi.remove,
    onMutate: async (id: string) => {
      await qc.cancelQueries({ queryKey: transactionKeys.all });
      const prev = qc.getQueriesData<{ content: Transaction[] }>({ queryKey: transactionKeys.all });
      qc.setQueriesData<{ content: Transaction[] }>({ queryKey: transactionKeys.all }, (old) => {
        if (!old) return old;
        return { ...old, content: old.content.filter((t) => t.id !== id) };
      });
      return { prev };
    },
    onError: (_e, _id, ctx) => {
      if (ctx) ctx.prev.forEach(([key, data]) => qc.setQueryData(key, data));
      toast.error(getErrorMessage(_e, 'Failed to delete transaction'));
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: transactionKeys.all });
      qc.invalidateQueries({ queryKey: ['dashboard'] });
      qc.invalidateQueries({ queryKey: ['budgets'] });
      qc.invalidateQueries({ queryKey: ['reports'] });
      toast.success('Transaction deleted');
    },
  });
}

