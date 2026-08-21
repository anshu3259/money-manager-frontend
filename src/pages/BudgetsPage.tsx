import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion } from 'framer-motion';
import { Plus, Pencil, Trash2, Target, AlertTriangle, TrendingDown } from 'lucide-react';
import { CategoryIcon } from '@/components/CategoryIcon';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { StatCard } from '@/components/StatCard';
import { StatCardSkeleton, Skeleton } from '@/components/Skeleton';
import { PageHeader } from '@/components/PageHeader';
import { Modal, ConfirmDialog } from '@/components/Modal';
import { ErrorState } from '@/components/ErrorState';
import { EmptyState } from '@/components/EmptyState';
import {
  useBudgets,
  useBudgetSummary,
  useBudgetAlerts,
  useCreateBudget,
  useUpdateBudget,
  useDeleteBudget,
} from '@/hooks/useBudgets';
import { useCategories } from '@/hooks/useCategories';
import { formatCurrency, formatDate, toSafeArray } from '@/utils/format';
import { DEFAULT_CATEGORIES } from '@/utils/constants';
import type { Budget, BudgetAlert } from '@/types/budget';
import type { Category } from '@/types/transaction';
import { cn } from '@/lib/utils';

const schema = z.object({
  categoryId: z.string().min(1, 'Category is required'),
  amount: z.coerce.number().positive('Amount must be positive'),
  period: z.string().min(1, 'Period is required'),
  startDate: z.string().min(1, 'Start date is required'),
  endDate: z.string().min(1, 'End date is required'),
});
type FormValues = z.infer<typeof schema>;

function statusOf(b: Budget): 'ON_TRACK' | 'WARNING' | 'EXCEEDED' {
  const spent = Number(b.spent || 0);
  const amount = Number(b.amount || 0);
  const pct = amount > 0 ? (spent / amount) * 100 : 0;
  if (pct >= 100) return 'EXCEEDED';
  if (pct >= 80) return 'WARNING';
  return 'ON_TRACK';
}

export function BudgetsPage() {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Budget | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const { data: rawBudgets, isLoading, isError, error, refetch } = useBudgets();
  const summary = useBudgetSummary();
  const alerts = useBudgetAlerts();
  const { data: rawCategories } = useCategories();
  const createMut = useCreateBudget();
  const updateMut = useUpdateBudget();
  const deleteMut = useDeleteBudget();

  const budgets = toSafeArray<Budget>(rawBudgets);
  const alertsList = toSafeArray<BudgetAlert>(alerts.data);
  const parsedCategories = toSafeArray<Category>(rawCategories);
  const categories = parsedCategories.length > 0 ? parsedCategories : DEFAULT_CATEGORIES;

  const form = useForm<FormValues>({ resolver: zodResolver(schema) });

  const openCreate = () => {
    setEditing(null);
    const now = new Date();
    const end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    form.reset({
      categoryId: '', amount: 0, period: 'MONTHLY',
      startDate: new Date(now.getFullYear(), now.getMonth(), 1).toISOString().slice(0, 10),
      endDate: end.toISOString().slice(0, 10),
    });
    setModalOpen(true);
  };

  const openEdit = (b: Budget) => {
    setEditing(b);
    const now = new Date();
    form.reset({
      categoryId: b.categoryId || b.category?.id || '',
      amount: Number(b.amount || 0),
      period: b.period || 'MONTHLY',
      startDate: b.startDate ? String(b.startDate).slice(0, 10) : now.toISOString().slice(0, 10),
      endDate: b.endDate ? String(b.endDate).slice(0, 10) : new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString().slice(0, 10),
    });
    setModalOpen(true);
  };

  const onSubmit = (values: FormValues) => {
    if (editing) {
      updateMut.mutate({ id: editing.id, data: values }, { onSuccess: () => setModalOpen(false) });
    } else {
      createMut.mutate(values, { onSuccess: () => setModalOpen(false) });
    }
  };

  const filteredExpenses = categories.filter((c) => c.type === 'EXPENSE');
  const expenseCategories = filteredExpenses.length > 0 ? filteredExpenses : DEFAULT_CATEGORIES.filter((c) => c.type === 'EXPENSE');


  return (
    <div className="space-y-6">
      <PageHeader
        title="Budgets"
        description="Set spending limits and track your progress"
        breadcrumbs={[{ label: 'Dashboard', href: '/app/dashboard' }, { label: 'Budgets' }]}
        actions={<Button onClick={openCreate}><Plus className="mr-2 h-4 w-4" /> Add Budget</Button>}
      />

      {/* Summary cards */}
      {summary.isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => <StatCardSkeleton key={i} />)}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard title="Total Budget" value={formatCurrency(summary.data?.totalBudget ?? 0)} icon={Target} accent="primary" />
          <StatCard title="Total Spent" value={formatCurrency(summary.data?.totalSpent ?? 0)} icon={TrendingDown} accent="destructive" delay={0.05} />
          <StatCard title="Remaining" value={formatCurrency(summary.data?.totalRemaining ?? 0)} icon={Target} accent="success" delay={0.1} />
          <StatCard title="Utilization" value={`${Math.round(summary.data?.utilization ?? 0)}%`} icon={Target} accent="warning" delay={0.15} />
        </div>
      )}

      {/* Alerts */}
      {alertsList.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><AlertTriangle className="h-5 w-5 text-amber-500" /> Budget Alerts</CardTitle>
            <CardDescription>Categories that need your attention</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {alertsList.map((a, i) => (
              <div key={a.id || i} className="flex items-center gap-3 rounded-lg border p-3">
                <Badge variant={a.severity === 'CRITICAL' ? 'destructive' : a.severity === 'WARNING' ? 'warning' : 'secondary'}>
                  {a.severity || 'ALERT'}
                </Badge>
                <span className="text-sm font-medium">{a.categoryName || 'Category'}</span>
                <span className="flex-1 text-sm text-muted-foreground">{a.message}</span>
                <span className="text-sm font-semibold">{Math.round(Number(a.percentage || 0))}%</span>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Budget cards */}
      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-44" />)}
        </div>
      ) : isError ? (
        <ErrorState error={error} onRetry={refetch} title="Failed to load budgets" />
      ) : budgets.length === 0 ? (
        <Card>
          <CardContent className="p-0">
            <EmptyState
              icon={<Target className="h-7 w-7" />}
              title="No budgets yet"
              description="Create a budget to start tracking your spending limits."
              action={{ label: 'Add Budget', onClick: openCreate }}
            />
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {budgets.map((b, i) => {
            const status = statusOf(b);
            const spent = Number(b.spent || 0);
            const amount = Number(b.amount || 0);
            const pct = amount > 0 ? Math.min((spent / amount) * 100, 100) : 0;
            const progressColor = status === 'EXCEEDED' ? 'bg-destructive' : status === 'WARNING' ? 'bg-amber-500' : 'bg-success';
            return (
              <motion.div key={b.id || i} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
                <Card className="group transition-shadow hover:shadow-lg">
                  <CardContent className="p-5">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl text-white" style={{ backgroundColor: b.category?.color ?? '#2563eb' }}>
                          <CategoryIcon name={b.category?.icon} className="h-5 w-5" />
                        </div>
                        <div>
                          <p className="font-semibold">{b.category?.name || b.categoryName || 'Budget'}</p>
                          <p className="text-xs text-muted-foreground">{b.period || 'MONTHLY'} · {formatDate(b.startDate)} - {formatDate(b.endDate)}</p>
                        </div>
                      </div>
                      <Badge variant={status === 'EXCEEDED' ? 'destructive' : status === 'WARNING' ? 'warning' : 'success'}>
                        {status === 'EXCEEDED' ? 'Exceeded' : status === 'WARNING' ? 'Warning' : 'On track'}
                      </Badge>
                    </div>

                    <div className="mt-4 flex items-end justify-between">
                      <div>
                        <p className="text-2xl font-bold">{formatCurrency(spent)}</p>
                        <p className="text-xs text-muted-foreground">of {formatCurrency(amount)}</p>
                      </div>
                      <p className="text-sm font-semibold">{Math.round(pct)}%</p>
                    </div>

                    <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-muted">
                      <motion.div
                        className={cn('h-full rounded-full', progressColor)}
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 0.8, ease: 'easeOut' }}
                      />
                    </div>

                    <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
                      <span>Remaining: {formatCurrency(Math.max(amount - spent, 0))}</span>
                      <div className="flex gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEdit(b)}><Pencil className="h-3.5 w-3.5" /></Button>
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setDeleteId(b.id)}><Trash2 className="h-3.5 w-3.5 text-destructive" /></Button>
                      </div>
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
        title={editing ? 'Edit Budget' : 'Add Budget'}
        description="Set a spending limit for a category."
        footer={
          <>
            <Button variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button onClick={form.handleSubmit(onSubmit)} disabled={createMut.isPending || updateMut.isPending}>
              {editing ? 'Save changes' : 'Create budget'}
            </Button>
          </>
        }
      >
        <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
          <div className="space-y-2">
            <Label>Category</Label>
            <select
              {...form.register('categoryId')}
              className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus:outline-none focus:ring-1 focus:ring-ring"
            >
              <option value="">Select category</option>
              {expenseCategories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            {form.formState.errors.categoryId && <p className="text-xs text-destructive">{form.formState.errors.categoryId.message}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="amount">Budget Amount</Label>
            <Input id="amount" type="number" step="0.01" {...form.register('amount')} />
            {form.formState.errors.amount && <p className="text-xs text-destructive">{form.formState.errors.amount.message}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="period">Period</Label>
            <select id="period" {...form.register('period')} className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus:outline-none focus:ring-1 focus:ring-ring">
              <option value="MONTHLY">Monthly</option>
              <option value="WEEKLY">Weekly</option>
              <option value="YEARLY">Yearly</option>
            </select>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="startDate">Start Date</Label>
              <Input id="startDate" type="date" {...form.register('startDate')} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="endDate">End Date</Label>
              <Input id="endDate" type="date" {...form.register('endDate')} />
            </div>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteId}
        onOpenChange={(o) => !o && setDeleteId(null)}
        title="Delete budget?"
        description="This budget will be permanently removed."
        confirmLabel="Delete"
        loading={deleteMut.isPending}
        onConfirm={() => deleteId && deleteMut.mutate(deleteId, { onSuccess: () => setDeleteId(null) })}
      />
    </div>
  );
}
