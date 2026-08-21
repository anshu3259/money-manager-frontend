import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion } from 'framer-motion';
import { Plus, Pencil, Trash2, Check, TrendingUp, TrendingDown } from 'lucide-react';
import { CategoryIcon } from '@/components/CategoryIcon';

import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { PageHeader } from '@/components/PageHeader';
import { Modal, ConfirmDialog } from '@/components/Modal';
import { SearchInput } from '@/components/SearchInput';
import { EmptyState } from '@/components/EmptyState';
import { ErrorState } from '@/components/ErrorState';
import { Skeleton } from '@/components/Skeleton';
import { useCategories, useCreateCategory, useUpdateCategory, useDeleteCategory } from '@/hooks/useCategories';
import { toSafeArray } from '@/utils/format';
import { CATEGORY_COLORS, CATEGORY_ICONS, DEFAULT_CATEGORIES } from '@/utils/constants';
import type { Category, TransactionType } from '@/types/transaction';
import { cn } from '@/lib/utils';

const schema = z.object({
  name: z.string().min(1, 'Name is required'),
  type: z.enum(['INCOME', 'EXPENSE']),
  color: z.string(),
  icon: z.string(),
});
type FormValues = z.infer<typeof schema>;

export function CategoriesPage() {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'ALL' | TransactionType>('ALL');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const { data: rawData, isLoading, isError, error, refetch } = useCategories();
  const createMut = useCreateCategory();
  const updateMut = useUpdateCategory();
  const deleteMut = useDeleteCategory();

  const parsedData = toSafeArray<Category>(rawData);
  const data = parsedData.length > 0 ? parsedData : DEFAULT_CATEGORIES;


  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: '', type: 'EXPENSE', color: CATEGORY_COLORS[0], icon: CATEGORY_ICONS[0] },
  });

  const openCreate = () => {
    setEditing(null);
    form.reset({ name: '', type: 'EXPENSE', color: CATEGORY_COLORS[0], icon: CATEGORY_ICONS[0] });
    setModalOpen(true);
  };

  const openEdit = (c: Category) => {
    setEditing(c);
    form.reset({ name: c.name, type: c.type, color: c.color, icon: c.icon });
    setModalOpen(true);
  };

  const onSubmit = (values: FormValues) => {
    if (editing) {
      updateMut.mutate({ id: editing.id, data: values }, { onSuccess: () => setModalOpen(false) });
    } else {
      createMut.mutate(values, { onSuccess: () => setModalOpen(false) });
    }
  };

  const filtered = data.filter((c) => {
    const name = c.name || '';
    const matchSearch = name.toLowerCase().includes(search.toLowerCase());
    const matchType = typeFilter === 'ALL' || c.type === typeFilter;
    return matchSearch && matchType;
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Categories"
        description="Organize your income and expense categories"
        breadcrumbs={[{ label: 'Dashboard', href: '/app/dashboard' }, { label: 'Categories' }]}
        actions={<Button onClick={openCreate}><Plus className="mr-2 h-4 w-4" /> Add Category</Button>}
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <SearchInput value={search} onChange={setSearch} placeholder="Search categories..." className="flex-1" />
        <div className="flex gap-2">
          {(['ALL', 'INCOME', 'EXPENSE'] as const).map((t) => (
            <Button
              key={t}
              variant={typeFilter === t ? 'default' : 'outline'}
              size="sm"
              onClick={() => setTypeFilter(t)}
            >
              {t === 'ALL' ? 'All' : t === 'INCOME' ? 'Income' : 'Expense'}
            </Button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-32" />)}
        </div>
      ) : isError ? (
        <ErrorState error={error} onRetry={refetch} title="Failed to load categories" />
      ) : filtered.length === 0 ? (
        <Card>
          <CardContent className="p-0">
            <EmptyState
              icon={<TrendingUp className="h-7 w-7" />}
              title="No categories found"
              description="Create your first category to start organizing transactions."
              action={{ label: 'Add Category', onClick: openCreate }}
            />
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((c, i) => {
            return (
              <motion.div
                key={c.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03 }}
              >
                <Card className="group relative overflow-hidden transition-shadow hover:shadow-lg">
                  <CardContent className="p-5">
                    <div className="flex items-start justify-between">
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl text-white" style={{ backgroundColor: c.color }}>
                        <CategoryIcon name={c.icon} className="h-6 w-6" />
                      </div>
                      <Badge variant={c.type === 'INCOME' ? 'success' : 'destructive'}>
                        {c.type === 'INCOME' ? <TrendingUp className="mr-1 h-3 w-3" /> : <TrendingDown className="mr-1 h-3 w-3" />}
                        {c.type}
                      </Badge>
                    </div>
                    <h3 className="mt-4 font-semibold">{c.name}</h3>
                    <div className="mt-3 flex gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                      <Button variant="outline" size="sm" onClick={() => openEdit(c)}><Pencil className="mr-1 h-3.5 w-3.5" /> Edit</Button>
                      <Button variant="ghost" size="sm" onClick={() => setDeleteId(c.id)}><Trash2 className="h-3.5 w-3.5 text-destructive" /></Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Modal */}
      <Modal
        open={modalOpen}
        onOpenChange={setModalOpen}
        title={editing ? 'Edit Category' : 'Add Category'}
        description="Choose a name, color, and icon for your category."
        size="lg"
        footer={
          <>
            <Button variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button onClick={form.handleSubmit(onSubmit)} disabled={createMut.isPending || updateMut.isPending}>
              {editing ? 'Save changes' : 'Create category'}
            </Button>
          </>
        }
      >
        <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="name">Name</Label>
              <Input id="name" {...form.register('name')} />
              {form.formState.errors.name && <p className="text-xs text-destructive">{form.formState.errors.name.message}</p>}
            </div>
            <div className="space-y-2">
              <Label>Type</Label>
              <div className="flex gap-2">
                {(['EXPENSE', 'INCOME'] as const).map((t) => (
                  <Button
                    key={t}
                    type="button"
                    variant={form.watch('type') === t ? 'default' : 'outline'}
                    className="flex-1"
                    onClick={() => form.setValue('type', t)}
                  >
                    {t === 'INCOME' ? <TrendingUp className="mr-1 h-4 w-4" /> : <TrendingDown className="mr-1 h-4 w-4" />}
                    {t}
                  </Button>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Color</Label>
            <div className="flex flex-wrap gap-2">
              {CATEGORY_COLORS.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => form.setValue('color', color)}
                  className={cn('flex h-8 w-8 items-center justify-center rounded-lg transition-transform hover:scale-110', form.watch('color') === color && 'ring-2 ring-offset-2 ring-offset-background ring-foreground')}
                  style={{ backgroundColor: color }}
                >
                  {form.watch('color') === color && <Check className="h-4 w-4 text-white" />}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label>Icon</Label>
            <div className="grid grid-cols-8 gap-2 rounded-lg border p-3 sm:grid-cols-12">
              {CATEGORY_ICONS.map((icon) => {
                const selected = form.watch('icon') === icon;
                return (
                  <button
                    key={icon}
                    type="button"
                    onClick={() => form.setValue('icon', icon)}
                    className={cn('flex h-9 w-9 items-center justify-center rounded-lg transition-colors', selected ? 'bg-primary text-primary-foreground' : 'hover:bg-muted')}
                  >
                    <CategoryIcon name={icon} className="h-4 w-4" />
                  </button>
                );
              })}
            </div>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteId}
        onOpenChange={(o) => !o && setDeleteId(null)}
        title="Delete category?"
        description="Transactions using this category may be affected."
        confirmLabel="Delete"
        loading={deleteMut.isPending}
        onConfirm={() => deleteId && deleteMut.mutate(deleteId, { onSuccess: () => setDeleteId(null) })}
      />
    </div>
  );
}
