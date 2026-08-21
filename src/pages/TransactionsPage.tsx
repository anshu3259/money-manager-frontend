import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion } from 'framer-motion';
import {
  Plus,
  Pencil,
  Trash2,
  Download,
  Filter,
  ArrowDownUp,
  TrendingDown,
} from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { PageHeader } from '@/components/PageHeader';
import { Modal, ConfirmDialog } from '@/components/Modal';
import { SearchInput } from '@/components/SearchInput';
import { Pagination } from '@/components/Pagination';
import { EmptyState } from '@/components/EmptyState';
import { ErrorState } from '@/components/ErrorState';
import { Skeleton } from '@/components/Skeleton';
import { useTransactions, useCreateTransaction, useUpdateTransaction, useDeleteTransaction } from '@/hooks/useTransactions';
import { useCategories } from '@/hooks/useCategories';
import {
  formatCurrency,
  formatDate,
  PAYMENT_METHOD_LABELS,
  TRANSACTION_TYPE_LABELS,
  downloadBlob,
  toSafeArray,
} from '@/utils/format';
import { DEFAULT_CATEGORIES } from '@/utils/constants';
import type {
  Transaction,
  TransactionInput,
  TransactionFilters,
  PaymentMethod,
  TransactionType,
  Category,
} from '@/types/transaction';
import { toast } from 'sonner';
import { reportApi } from '@/api/reports';

const schema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().optional(),
  amount: z.coerce.number().positive('Amount must be positive'),
  type: z.enum(['INCOME', 'EXPENSE']),
  date: z.string().min(1, 'Date is required'),
  categoryId: z.string().min(1, 'Category is required'),
  paymentMethod: z.enum(['CASH', 'CREDIT_CARD', 'DEBIT_CARD', 'BANK_TRANSFER', 'UPI', 'PAYPAL', 'OTHER']),
});
type FormValues = z.infer<typeof schema>;

const paymentMethods: PaymentMethod[] = ['CASH', 'CREDIT_CARD', 'DEBIT_CARD', 'BANK_TRANSFER', 'UPI', 'PAYPAL', 'OTHER'];

export function TransactionsPage() {
  const [filters, setFilters] = useState<TransactionFilters>({ page: 1, size: 10, sortBy: 'date', sortDir: 'desc' });
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Transaction | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);

  const { data, isLoading, isError, error, refetch } = useTransactions({ ...filters, search });
  const { data: rawCategories } = useCategories();
  const createMut = useCreateTransaction();
  const updateMut = useUpdateTransaction();
  const deleteMut = useDeleteTransaction();

  const transactions = toSafeArray<Transaction>(data?.content ?? data);
  const parsedCategories = toSafeArray<Category>(rawCategories);
  const categories = parsedCategories.length > 0 ? parsedCategories : DEFAULT_CATEGORIES;

  const form = useForm<FormValues>({ resolver: zodResolver(schema) });

  const openCreate = () => {
    setEditing(null);
    form.reset({
      title: '', description: '', amount: 0, type: 'EXPENSE',
      date: new Date().toISOString().slice(0, 10), categoryId: '', paymentMethod: 'CASH',
    });
    setModalOpen(true);
  };

  const openEdit = (t: Transaction) => {
    setEditing(t);
    form.reset({
      title: t.title, description: t.description ?? '', amount: t.amount, type: t.type,
      date: (t.date || '').slice(0, 10), categoryId: t.categoryId || t.category?.id || '', paymentMethod: t.paymentMethod,
    });
    setModalOpen(true);
  };

  const onSubmit = (values: FormValues) => {
    const selectedCat = categories.find((c) => c.id === values.categoryId);
    const payload: TransactionInput = {
      ...values,
      categoryName: selectedCat?.name,
      category: selectedCat,
      description: values.description?.trim() || undefined,
    };
    if (editing) {
      updateMut.mutate({ id: editing.id, data: payload }, { onSuccess: () => setModalOpen(false) });
    } else {
      createMut.mutate(payload, { onSuccess: () => setModalOpen(false) });
    }
  };

  const handleExport = async (type: 'csv' | 'excel' | 'pdf') => {
    setExporting(true);
    try {
      let blob: Blob;
      if (type === 'pdf') blob = await reportApi.exportPdf(filters);
      else if (type === 'excel') blob = await reportApi.exportExcel(filters);
      else blob = await reportApi.exportCsv(filters);
      downloadBlob(blob, `transactions-${new Date().toISOString().slice(0, 10)}.${type === 'excel' ? 'xlsx' : type}`);
      toast.success(`Exported transactions as ${type.toUpperCase()}`);
    } catch {
      toast.error('Failed to export transactions');
    } finally {
      setExporting(false);
    }
  };

  const setSort = (field: string) => {
    setFilters((f) => ({
      ...f,
      sortBy: field,
      sortDir: f.sortBy === field && f.sortDir === 'asc' ? 'desc' : 'asc',
      page: 1,
    }));
  };

  const currentType = form.watch('type') || 'EXPENSE';
  const filteredCategories = categories.filter((c) => c.type === currentType);
  const modalCategories = filteredCategories.length > 0 ? filteredCategories : DEFAULT_CATEGORIES.filter((c) => c.type === currentType);


  return (
    <div className="space-y-6">
      <PageHeader
        title="Transactions"
        description="View, filter, and manage your financial records"
        breadcrumbs={[{ label: 'Dashboard', href: '/app/dashboard' }, { label: 'Transactions' }]}
        actions={
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => handleExport('csv')} disabled={exporting}>
              <Download className="mr-1.5 h-4 w-4" /> CSV
            </Button>
            <Button variant="outline" size="sm" onClick={() => handleExport('excel')} disabled={exporting}>
              <Download className="mr-1.5 h-4 w-4" /> Excel
            </Button>
            <Button variant="outline" size="sm" onClick={() => handleExport('pdf')} disabled={exporting}>
              <Download className="mr-1.5 h-4 w-4" /> PDF
            </Button>
            <Button onClick={openCreate}><Plus className="mr-2 h-4 w-4" /> Add Transaction</Button>
          </div>
        }
      />

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            <SearchInput value={search} onChange={(v) => { setSearch(v); setFilters((f) => ({ ...f, page: 1 })); }} placeholder="Search title or description..." className="flex-1" />
            <div className="flex flex-wrap items-center gap-2">
              <Select value={filters.type ?? 'ALL'} onValueChange={(v) => setFilters((f) => ({ ...f, type: v === 'ALL' ? undefined : (v as TransactionType), page: 1 }))}>
                <SelectTrigger className="w-[130px]"><SelectValue placeholder="Type" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Types</SelectItem>
                  <SelectItem value="INCOME">Income</SelectItem>
                  <SelectItem value="EXPENSE">Expense</SelectItem>
                </SelectContent>
              </Select>
              <Select value={filters.categoryId ?? 'ALL'} onValueChange={(v) => setFilters((f) => ({ ...f, categoryId: v === 'ALL' ? undefined : v, page: 1 }))}>
                <SelectTrigger className="w-[150px]"><SelectValue placeholder="Category" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Categories</SelectItem>
                  {categories.map((c) => (
                    <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={filters.paymentMethod ?? 'ALL'} onValueChange={(v) => setFilters((f) => ({ ...f, paymentMethod: v === 'ALL' ? undefined : (v as PaymentMethod), page: 1 }))}>
                <SelectTrigger className="w-[150px]"><SelectValue placeholder="Payment" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Methods</SelectItem>
                  {paymentMethods.map((m) => (
                    <SelectItem key={m} value={m}>{PAYMENT_METHOD_LABELS[m]}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Input type="date" value={filters.startDate ?? ''} onChange={(e) => setFilters((f) => ({ ...f, startDate: e.target.value, page: 1 }))} className="w-[150px]" />
              <Input type="date" value={filters.endDate ?? ''} onChange={(e) => setFilters((f) => ({ ...f, endDate: e.target.value, page: 1 }))} className="w-[150px]" />
              {(filters.type || filters.categoryId || filters.paymentMethod || filters.startDate || filters.endDate) && (
                <Button variant="ghost" size="sm" onClick={() => setFilters({ page: 1, size: 10, sortBy: 'date', sortDir: 'desc' })}>
                  <Filter className="mr-1 h-3.5 w-3.5" /> Clear
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="space-y-2 p-4">
              {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}
            </div>
          ) : isError ? (
            <ErrorState error={error} onRetry={refetch} title="Failed to load transactions" />
          ) : transactions.length === 0 ? (
            <EmptyState
              icon={<TrendingDown className="h-7 w-7" />}
              title="No transactions found"
              description="Add your first transaction or adjust your filters."
              action={{ label: 'Add Transaction', onClick: openCreate }}
            />
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead><button className="flex items-center gap-1 hover:text-foreground" onClick={() => setSort('title')}>Title <ArrowDownUp className="h-3 w-3" /></button></TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead><button className="flex items-center gap-1 hover:text-foreground" onClick={() => setSort('type')}>Type <ArrowDownUp className="h-3 w-3" /></button></TableHead>
                    <TableHead>Payment</TableHead>
                    <TableHead><button className="flex items-center gap-1 hover:text-foreground" onClick={() => setSort('date')}>Date <ArrowDownUp className="h-3 w-3" /></button></TableHead>
                    <TableHead className="text-right"><button className="flex items-center gap-1 hover:text-foreground ml-auto" onClick={() => setSort('amount')}>Amount <ArrowDownUp className="h-3 w-3" /></button></TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {transactions.map((t, idx) => (
                    <motion.tr
                      key={t.id || idx}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="border-b transition-colors hover:bg-muted/50"
                    >
                      <TableCell className="font-medium">{t.title}</TableCell>
                      <TableCell>
                        <span className="inline-flex items-center gap-2 text-sm">
                          <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: t.category?.color || t.categoryColor || '#2563eb' }} />
                          {t.category?.name || t.categoryName || 'General'}
                        </span>
                      </TableCell>
                      <TableCell>
                        <Badge variant={t.type === 'INCOME' ? 'success' : 'destructive'}>
                          {TRANSACTION_TYPE_LABELS[t.type] || t.type || 'Transaction'}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">{PAYMENT_METHOD_LABELS[t.paymentMethod] || t.paymentMethod || 'Other'}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">{formatDate(t.date)}</TableCell>
                      <TableCell className={`text-right font-semibold ${t.type === 'INCOME' ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
                        {t.type === 'INCOME' ? '+' : '-'}{formatCurrency(t.amount)}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1">
                          <Button variant="ghost" size="icon" onClick={() => openEdit(t)}><Pencil className="h-4 w-4" /></Button>
                          <Button variant="ghost" size="icon" onClick={() => setDeleteId(t.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                        </div>
                      </TableCell>
                    </motion.tr>
                  ))}
                </TableBody>
              </Table>
              <Pagination
                page={data?.number ? data.number + 1 : data?.page ?? 1}
                totalPages={data?.totalPages ?? 1}
                onPageChange={(p) => setFilters((f) => ({ ...f, page: p }))}
              />
            </>
          )}
        </CardContent>
      </Card>

      {/* Create/Edit modal */}
      <Modal
        open={modalOpen}
        onOpenChange={setModalOpen}
        title={editing ? 'Edit Transaction' : 'Add Transaction'}
        description="Record a new income or expense entry."
        size="lg"
        footer={
          <>
            <Button variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button onClick={form.handleSubmit(onSubmit)} disabled={createMut.isPending || updateMut.isPending}>
              {editing ? 'Save changes' : 'Add transaction'}
            </Button>
          </>
        }
      >
        <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="title">Title</Label>
              <Input id="title" {...form.register('title')} />
              {form.formState.errors.title && <p className="text-xs text-destructive">{form.formState.errors.title.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="amount">Amount</Label>
              <Input id="amount" type="number" step="0.01" {...form.register('amount')} />
              {form.formState.errors.amount && <p className="text-xs text-destructive">{form.formState.errors.amount.message}</p>}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Type</Label>
              <Select value={form.watch('type')} onValueChange={(v) => { form.setValue('type', v as TransactionType); form.setValue('categoryId', ''); }}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="EXPENSE">Expense</SelectItem>
                  <SelectItem value="INCOME">Income</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="date">Date</Label>
              <Input id="date" type="date" {...form.register('date')} />
              {form.formState.errors.date && <p className="text-xs text-destructive">{form.formState.errors.date.message}</p>}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Category</Label>
              <Select value={form.watch('categoryId')} onValueChange={(v) => form.setValue('categoryId', v)}>
                <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
                <SelectContent>
                  {modalCategories.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      <span className="inline-flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full" style={{ backgroundColor: c.color || '#2563eb' }} />
                        {c.name}
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {form.formState.errors.categoryId && <p className="text-xs text-destructive">{form.formState.errors.categoryId.message}</p>}
            </div>
            <div className="space-y-2">
              <Label>Payment Method</Label>
              <Select value={form.watch('paymentMethod')} onValueChange={(v) => form.setValue('paymentMethod', v as PaymentMethod)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {paymentMethods.map((m) => <SelectItem key={m} value={m}>{PAYMENT_METHOD_LABELS[m]}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description (optional)</Label>
            <Textarea id="description" rows={3} {...form.register('description')} />
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteId}
        onOpenChange={(o) => !o && setDeleteId(null)}
        title="Delete transaction?"
        description="This transaction will be permanently removed."
        confirmLabel="Delete"
        loading={deleteMut.isPending}
        onConfirm={() => deleteId && deleteMut.mutate(deleteId, { onSuccess: () => setDeleteId(null) })}
      />
    </div>
  );
}
