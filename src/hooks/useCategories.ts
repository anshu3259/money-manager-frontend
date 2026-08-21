import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { categoryApi } from '@/api/categories';
import type { Category } from '@/types/transaction';
import { DEFAULT_CATEGORIES } from '@/utils/constants';
import { toast } from 'sonner';
import { getErrorMessage } from '@/api/client';

export const categoryKeys = {
  all: ['categories'] as const,
};

export function useCategories() {
  return useQuery<Category[]>({
    queryKey: categoryKeys.all,
    queryFn: async () => {
      try {
        const data = await categoryApi.list();
        return data && data.length > 0 ? data : DEFAULT_CATEGORIES;
      } catch (err) {
        console.warn('Backend categories endpoint error; using default categories fallback:', err);
        return DEFAULT_CATEGORIES;
      }
    },
    initialData: DEFAULT_CATEGORIES,
    placeholderData: DEFAULT_CATEGORIES,
  });
}

export function useCreateCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: categoryApi.create,
    onMutate: async (data) => {
      await qc.cancelQueries({ queryKey: categoryKeys.all });
      const prev = qc.getQueryData<Category[]>(categoryKeys.all);
      const optimistic: Category = { id: `temp-${Date.now()}`, ...data };
      qc.setQueryData<Category[]>(categoryKeys.all, (old) => [...(old ?? []), optimistic]);
      return { prev };
    },
    onError: (_e, _v, ctx) => {
      if (ctx) qc.setQueryData(categoryKeys.all, ctx.prev);
      toast.error(getErrorMessage(_e, 'Failed to create category'));
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: categoryKeys.all });
      qc.invalidateQueries({ queryKey: ['transactions'] });
      qc.invalidateQueries({ queryKey: ['budgets'] });
      qc.invalidateQueries({ queryKey: ['dashboard'] });
      toast.success('Category created');
    },
  });
}

export function useUpdateCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Category> }) => categoryApi.update(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: categoryKeys.all });
      qc.invalidateQueries({ queryKey: ['transactions'] });
      qc.invalidateQueries({ queryKey: ['budgets'] });
      qc.invalidateQueries({ queryKey: ['dashboard'] });
      toast.success('Category updated');
    },
    onError: (e) => toast.error(getErrorMessage(e, 'Failed to update category')),
  });
}

export function useDeleteCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: categoryApi.remove,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: categoryKeys.all });
      qc.invalidateQueries({ queryKey: ['transactions'] });
      qc.invalidateQueries({ queryKey: ['budgets'] });
      qc.invalidateQueries({ queryKey: ['dashboard'] });
      toast.success('Category deleted');
    },
    onError: (e) => toast.error(getErrorMessage(e, 'Failed to delete category')),
  });
}

