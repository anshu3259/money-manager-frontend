import { useState } from 'react';
import { Download, Calendar } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { PageHeader } from '@/components/PageHeader';
import { ErrorState } from '@/components/ErrorState';
import { Skeleton } from '@/components/Skeleton';
import { BarChartComponent, CategoryPieChart, IncomeExpenseAreaChart, LineChartComponent } from '@/components/Charts';
import {
  useMonthlyReport,
  useYearlyReport,
  useCategoryReport,
  usePaymentReport,
  useCashflowReport,
} from '@/hooks/useReports';
import { formatCurrency, formatDate, downloadBlob, toSafeArray } from '@/utils/format';
import { reportApi } from '@/api/reports';
import type {
  ReportFilters,
  MonthlyReport,
  CategoryReport,
  PaymentReport,
  CashflowReport,
} from '@/types/report';
import { toast } from 'sonner';

export function ReportsPage() {
  const [filters, setFilters] = useState<ReportFilters>({});
  const [exporting, setExporting] = useState<string | null>(null);

  const monthly = useMonthlyReport(filters);
  const yearly = useYearlyReport(filters);
  const category = useCategoryReport(filters);
  const payment = usePaymentReport(filters);
  const cashflow = useCashflowReport(filters);

  const monthlyList = toSafeArray<MonthlyReport>(monthly.data);
  const yearlyMonthlyList = toSafeArray<MonthlyReport>(yearly.data?.monthly);
  const categoryList = toSafeArray<CategoryReport>(category.data);
  const paymentList = toSafeArray<PaymentReport>(payment.data);
  const cashflowList = toSafeArray<CashflowReport>(cashflow.data);

  const handleExport = async (type: 'pdf' | 'excel' | 'csv') => {
    setExporting(type);
    try {
      const fn = type === 'pdf' ? reportApi.exportPdf : type === 'excel' ? reportApi.exportExcel : reportApi.exportCsv;
      const blob = await fn(filters);
      downloadBlob(blob, `report.${type === 'excel' ? 'xlsx' : type}`);
      toast.success(`Exported as ${type.toUpperCase()}`);
    } catch {
      toast.error('Export failed');
    } finally {
      setExporting(null);
    }
  };

  const setFilter = (key: keyof ReportFilters, value: string) => {
    setFilters((f) => ({ ...f, [key]: value || undefined }));
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports"
        description="Analyze your financial data across different views"
        breadcrumbs={[{ label: 'Dashboard', href: '/app/dashboard' }, { label: 'Reports' }]}
        actions={
          <>
            <Button variant="outline" onClick={() => handleExport('csv')} disabled={!!exporting}>
              {exporting === 'csv' ? 'Exporting...' : 'CSV'}
            </Button>
            <Button variant="outline" onClick={() => handleExport('excel')} disabled={!!exporting}>
              {exporting === 'excel' ? 'Exporting...' : 'Excel'}
            </Button>
            <Button onClick={() => handleExport('pdf')} disabled={!!exporting}>
              <Download className="mr-2 h-4 w-4" /> {exporting === 'pdf' ? 'Exporting...' : 'PDF'}
            </Button>
          </>
        }
      />

      {/* Date filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-end">
            <div className="flex items-center gap-2 text-sm font-medium"><Calendar className="h-4 w-4" /> Date range:</div>
            <div className="space-y-1">
              <Label htmlFor="startDate" className="text-xs">From</Label>
              <Input id="startDate" type="date" value={filters.startDate ?? ''} onChange={(e) => setFilter('startDate', e.target.value)} className="w-[180px]" />
            </div>
            <div className="space-y-1">
              <Label htmlFor="endDate" className="text-xs">To</Label>
              <Input id="endDate" type="date" value={filters.endDate ?? ''} onChange={(e) => setFilter('endDate', e.target.value)} className="w-[180px]" />
            </div>
            <div className="space-y-1">
              <Label htmlFor="year" className="text-xs">Year</Label>
              <Input id="year" type="number" placeholder="2025" value={filters.year ?? ''} onChange={(e) => setFilter('year', e.target.value)} className="w-[120px]" />
            </div>
            <Button variant="ghost" size="sm" onClick={() => setFilters({})}>Clear</Button>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="monthly">
        <TabsList className="grid w-full grid-cols-2 sm:grid-cols-5">
          <TabsTrigger value="monthly">Monthly</TabsTrigger>
          <TabsTrigger value="yearly">Yearly</TabsTrigger>
          <TabsTrigger value="category">Category</TabsTrigger>
          <TabsTrigger value="payment">Payment</TabsTrigger>
          <TabsTrigger value="cashflow">Cashflow</TabsTrigger>
        </TabsList>

        {/* Monthly */}
        <TabsContent value="monthly" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Monthly Income vs Expense</CardTitle>
              <CardDescription>Compare your income and expenses month by month</CardDescription>
            </CardHeader>
            <CardContent>
              {monthly.isLoading ? <Skeleton className="h-[300px]" /> : monthly.isError ? <ErrorState error={monthly.error} onRetry={monthly.refetch} /> : (
                <IncomeExpenseAreaChart data={monthlyList.map((m) => ({ label: m.month || m.label || '', income: Number(m.income || 0), expense: Number(m.expense || 0) }))} />
              )}
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>Monthly Breakdown</CardTitle></CardHeader>
            <CardContent>
              {monthly.isLoading ? <Skeleton className="h-40" /> : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Month</TableHead>
                      <TableHead className="text-right">Income</TableHead>
                      <TableHead className="text-right">Expense</TableHead>
                      <TableHead className="text-right">Savings</TableHead>
                      <TableHead className="text-right">Rate</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {monthlyList.map((m, idx) => (
                      <TableRow key={m.month || idx}>
                        <TableCell className="font-medium">{m.month || m.label || '—'}</TableCell>
                        <TableCell className="text-right text-emerald-600">{formatCurrency(m.income || 0)}</TableCell>
                        <TableCell className="text-right text-red-600">{formatCurrency(m.expense || 0)}</TableCell>
                        <TableCell className="text-right font-semibold">{formatCurrency(m.savings || 0)}</TableCell>
                        <TableCell className="text-right">{Math.round(Number(m.savingsRate || 0))}%</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Yearly */}
        <TabsContent value="yearly" className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <Card><CardContent className="p-5"><p className="text-sm text-muted-foreground">Annual Income</p><p className="mt-1 text-2xl font-bold text-emerald-600">{formatCurrency(yearly.data?.income ?? 0)}</p></CardContent></Card>
            <Card><CardContent className="p-5"><p className="text-sm text-muted-foreground">Annual Expense</p><p className="mt-1 text-2xl font-bold text-red-600">{formatCurrency(yearly.data?.expense ?? 0)}</p></CardContent></Card>
            <Card><CardContent className="p-5"><p className="text-sm text-muted-foreground">Annual Savings</p><p className="mt-1 text-2xl font-bold">{formatCurrency(yearly.data?.savings ?? 0)}</p></CardContent></Card>
          </div>
          <Card>
            <CardHeader><CardTitle>Yearly Trend</CardTitle><CardDescription>Monthly breakdown for the year</CardDescription></CardHeader>
            <CardContent>
              {yearly.isLoading ? <Skeleton className="h-[300px]" /> : yearly.isError ? <ErrorState error={yearly.error} onRetry={yearly.refetch} /> : (
                <BarChartComponent data={yearlyMonthlyList.map((m) => ({ label: m.month || m.label || '', amount: Number(m.savings || m.amount || 0) }))} color="#2563eb" />
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Category */}
        <TabsContent value="category" className="space-y-4">
          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader><CardTitle>Spending by Category</CardTitle><CardDescription>Distribution of expenses</CardDescription></CardHeader>
              <CardContent>
                {category.isLoading ? <Skeleton className="h-[300px]" /> : category.isError ? <ErrorState error={category.error} onRetry={category.refetch} /> : (
                  <CategoryPieChart data={categoryList.map((c) => ({ name: c.categoryName || c.name || 'Category', value: Number(c.totalAmount || c.value || c.amount || 0), color: c.color }))} />
                )}
              </CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle>Category Breakdown</CardTitle></CardHeader>
              <CardContent>
                {category.isLoading ? <Skeleton className="h-40" /> : (
                  <Table>
                    <TableHeader><TableRow><TableHead>Category</TableHead><TableHead className="text-right">Amount</TableHead><TableHead className="text-right">Transactions</TableHead><TableHead className="text-right">Share</TableHead></TableRow></TableHeader>
                    <TableBody>
                      {categoryList.map((c, idx) => (
                        <TableRow key={c.categoryName || c.name || idx}>
                          <TableCell><span className="inline-flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: c.color || '#2563eb' }} />{c.categoryName || c.name}</span></TableCell>
                          <TableCell className="text-right font-semibold">{formatCurrency(c.totalAmount || c.amount || 0)}</TableCell>
                          <TableCell className="text-right">{c.transactionCount ?? 0}</TableCell>
                          <TableCell className="text-right">{Math.round(Number(c.percentage || 0))}%</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Payment */}
        <TabsContent value="payment" className="space-y-4">
          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader><CardTitle>Spending by Payment Method</CardTitle></CardHeader>
              <CardContent>
                {payment.isLoading ? <Skeleton className="h-[300px]" /> : payment.isError ? <ErrorState error={payment.error} onRetry={payment.refetch} /> : (
                  <CategoryPieChart data={paymentList.map((p) => ({ name: p.paymentMethod || p.name || 'Method', value: Number(p.totalAmount || p.value || p.amount || 0) }))} />
                )}
              </CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle>Payment Method Breakdown</CardTitle></CardHeader>
              <CardContent>
                {payment.isLoading ? <Skeleton className="h-40" /> : (
                  <Table>
                    <TableHeader><TableRow><TableHead>Method</TableHead><TableHead className="text-right">Amount</TableHead><TableHead className="text-right">Transactions</TableHead><TableHead className="text-right">Share</TableHead></TableRow></TableHeader>
                    <TableBody>
                      {paymentList.map((p, idx) => (
                        <TableRow key={p.paymentMethod || p.name || idx}>
                          <TableCell className="font-medium">{p.paymentMethod || p.name || 'Method'}</TableCell>
                          <TableCell className="text-right font-semibold">{formatCurrency(p.totalAmount || p.amount || 0)}</TableCell>
                          <TableCell className="text-right">{p.transactionCount ?? 0}</TableCell>
                          <TableCell className="text-right">{Math.round(Number(p.percentage || 0))}%</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Cashflow */}
        <TabsContent value="cashflow" className="space-y-4">
          <Card>
            <CardHeader><CardTitle>Cashflow Report</CardTitle><CardDescription>Inflow, outflow, and net cash over time</CardDescription></CardHeader>
            <CardContent>
              {cashflow.isLoading ? <Skeleton className="h-[300px]" /> : cashflow.isError ? <ErrorState error={cashflow.error} onRetry={cashflow.refetch} /> : (
                <LineChartComponent data={cashflowList.map((c) => ({ label: c.date || c.label || '', inflow: Number(c.inflow || 0), outflow: Number(c.outflow || 0), net: Number(c.net || 0) }))} />
              )}
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>Cashflow Details</CardTitle></CardHeader>
            <CardContent>
              {cashflow.isLoading ? <Skeleton className="h-40" /> : (
                <Table>
                  <TableHeader><TableRow><TableHead>Date</TableHead><TableHead className="text-right">Inflow</TableHead><TableHead className="text-right">Outflow</TableHead><TableHead className="text-right">Net</TableHead><TableHead className="text-right">Cumulative</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {cashflowList.map((c, idx) => (
                      <TableRow key={c.date || idx}>
                        <TableCell className="font-medium">{formatDate(c.date || '')}</TableCell>
                        <TableCell className="text-right text-emerald-600">{formatCurrency(c.inflow || 0)}</TableCell>
                        <TableCell className="text-right text-red-600">{formatCurrency(c.outflow || 0)}</TableCell>
                        <TableCell className="text-right font-semibold">{formatCurrency(c.net || 0)}</TableCell>
                        <TableCell className="text-right">{formatCurrency(c.cumulative || 0)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

