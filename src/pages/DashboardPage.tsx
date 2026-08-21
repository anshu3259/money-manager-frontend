import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  TrendingUp,
  TrendingDown,
  PiggyBank,
  Target,
  Receipt,
  ArrowRight,
  Heart,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { StatCard } from '@/components/StatCard';
import { StatCardSkeleton, ChartSkeleton, Skeleton } from '@/components/Skeleton';
import { ErrorState } from '@/components/ErrorState';
import { PageHeader } from '@/components/PageHeader';
import {
  IncomeExpenseAreaChart,
  CategoryPieChart,
  BarChartComponent,
  TrendAreaChart,
} from '@/components/Charts';
import {
  useDashboardSummary,
  useRecentTransactions,
  useTopExpenseCategories,
  useTopIncomeCategories,
  useMonthlyIncomeExpense,
  useExpenseByCategory,
  useIncomeByCategory,
  usePaymentMethodChart,
  useTrendChart,
  useDailyExpense,
  useHealthScore,
} from '@/hooks/useDashboard';
import { formatCurrency, relativeTime, PAYMENT_METHOD_LABELS, toSafeArray } from '@/utils/format';
import type {
  ChartPoint,
  CategoryChartPoint,
  PaymentMethodChartPoint,
  DailyExpensePoint,
  TopCategory,
  RecentTransaction,
} from '@/types/dashboard';


export function DashboardPage() {
  const summary = useDashboardSummary();
  const recent = useRecentTransactions();
  const topExpense = useTopExpenseCategories();
  const topIncome = useTopIncomeCategories();
  const monthly = useMonthlyIncomeExpense();
  const expenseCat = useExpenseByCategory();
  const incomeCat = useIncomeByCategory();
  const payment = usePaymentMethodChart();
  const trend = useTrendChart();
  const daily = useDailyExpense();
  const health = useHealthScore();

  const monthlyList = toSafeArray<ChartPoint>(monthly.data);
  const expenseCatList = toSafeArray<CategoryChartPoint>(expenseCat.data);
  const incomeCatList = toSafeArray<CategoryChartPoint>(incomeCat.data);
  const paymentList = toSafeArray<PaymentMethodChartPoint>(payment.data);
  const trendList = toSafeArray<ChartPoint>(trend.data);
  const dailyList = toSafeArray<DailyExpensePoint>(daily.data);
  const topExpenseList = toSafeArray<TopCategory>(topExpense.data);
  const recentList = toSafeArray<RecentTransaction>(recent.data);
  const topIncomeList = toSafeArray<TopCategory>(topIncome.data);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        description="Overview of your financial activity"
        breadcrumbs={[{ label: 'Home', href: '/app/dashboard' }, { label: 'Dashboard' }]}
      />

      {/* Stat cards */}
      {summary.isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {Array.from({ length: 5 }).map((_, i) => <StatCardSkeleton key={i} />)}
        </div>
      ) : summary.isError ? (
        <ErrorState error={summary.error} onRetry={summary.refetch} title="Failed to load summary" />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          <StatCard title="Total Income" value={formatCurrency(summary.data?.totalIncome ?? 0)} icon={TrendingUp} accent="success" delay={0} />
          <StatCard title="Total Expense" value={formatCurrency(summary.data?.totalExpense ?? 0)} icon={TrendingDown} accent="destructive" delay={0.05} />
          <StatCard title="Savings" value={formatCurrency(summary.data?.totalSavings ?? 0)} icon={PiggyBank} accent="primary" delay={0.1} />
          <StatCard title="Budget Used" value={`${Math.round(summary.data?.budgetUtilization ?? 0)}%`} icon={Target} accent="warning" delay={0.15} />
          <StatCard title="Transactions" value={String(summary.data?.transactionCount ?? 0)} icon={Receipt} accent="primary" delay={0.2} />
        </div>
      )}

      {/* Charts row 1 */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Income vs Expense</CardTitle>
            <CardDescription>Monthly comparison over time</CardDescription>
          </CardHeader>
          <CardContent>
            {monthly.isLoading ? (
              <ChartSkeleton className="border-0 shadow-none" />
            ) : monthly.isError ? (
              <ErrorState error={monthly.error} onRetry={monthly.refetch} />
            ) : (
              <IncomeExpenseAreaChart data={monthlyList} />
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Expense by Category</CardTitle>
            <CardDescription>Where your money goes</CardDescription>
          </CardHeader>
          <CardContent>
            {expenseCat.isLoading ? (
              <ChartSkeleton className="border-0 shadow-none" />
            ) : expenseCat.isError ? (
              <ErrorState error={expenseCat.error} onRetry={expenseCat.refetch} />
            ) : expenseCatList.length === 0 ? (
              <p className="py-20 text-center text-sm text-muted-foreground">No expense data yet</p>
            ) : (
              <CategoryPieChart data={expenseCatList} />
            )}
          </CardContent>
        </Card>
      </div>

      {/* Charts row 2 */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Income by Category</CardTitle>
            <CardDescription>Where your money comes from</CardDescription>
          </CardHeader>
          <CardContent>
            {incomeCat.isLoading ? (
              <ChartSkeleton className="border-0 shadow-none" />
            ) : incomeCat.isError ? (
              <ErrorState error={incomeCat.error} onRetry={incomeCat.refetch} />
            ) : incomeCatList.length === 0 ? (
              <p className="py-20 text-center text-sm text-muted-foreground">No income data yet</p>
            ) : (
              <CategoryPieChart data={incomeCatList} />
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Payment Methods</CardTitle>
            <CardDescription>Spending by payment type</CardDescription>
          </CardHeader>
          <CardContent>
            {payment.isLoading ? (
              <ChartSkeleton className="border-0 shadow-none" />
            ) : payment.isError ? (
              <ErrorState error={payment.error} onRetry={payment.refetch} />
            ) : paymentList.length === 0 ? (
              <p className="py-20 text-center text-sm text-muted-foreground">No payment method data yet</p>
            ) : (
              <CategoryPieChart
                data={paymentList.map((p) => ({
                  name: p.name || p.paymentMethod || p.label || 'Other',
                  value: Number(p.value || p.amount || 0),
                }))}
              />
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Trend</CardTitle>
            <CardDescription>Overall financial trend</CardDescription>
          </CardHeader>
          <CardContent>
            {trend.isLoading ? (
              <ChartSkeleton className="border-0 shadow-none" />
            ) : trend.isError ? (
              <ErrorState error={trend.error} onRetry={trend.refetch} />
            ) : (
              <TrendAreaChart data={trendList} />
            )}
          </CardContent>
        </Card>
      </div>

      {/* Daily expense + Health score */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Daily Expense</CardTitle>
            <CardDescription>Your spending day by day</CardDescription>
          </CardHeader>
          <CardContent>
            {daily.isLoading ? (
              <ChartSkeleton className="border-0 shadow-none" />
            ) : daily.isError ? (
              <ErrorState error={daily.error} onRetry={daily.refetch} />
            ) : (
              <BarChartComponent
                data={dailyList.map((d) => ({
                  label: d.date || d.label || '',
                  amount: Number(d.amount || d.value || 0),
                }))}
                color="#ef4444"
              />
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Heart className="h-5 w-5 text-rose-500" /> Financial Health</CardTitle>
            <CardDescription>Your financial wellness score</CardDescription>
          </CardHeader>
          <CardContent>
            {health.isLoading ? (
              <div className="space-y-3 py-6">
                <Skeleton className="mx-auto h-24 w-24 rounded-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-3/4" />
              </div>
            ) : health.isError ? (
              <ErrorState error={health.error} onRetry={health.refetch} />
            ) : (
              <HealthScoreView score={health.data} />
            )}
          </CardContent>
        </Card>
      </div>

      {/* Top categories + Recent transactions */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Top Expense Categories</CardTitle>
            <CardDescription>Categories you spend the most on</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {topExpense.isLoading ? (
              Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-12 w-full" />)
            ) : topExpense.isError ? (
              <ErrorState error={topExpense.error} onRetry={topExpense.refetch} />
            ) : topExpenseList.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">No data yet</p>
            ) : (
              topExpenseList.map((c, i) => (
                <div key={c.id || i} className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg text-white" style={{ backgroundColor: c.color || '#2563eb' }}>
                    <span className="text-sm font-bold">{i + 1}</span>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium">{c.name}</p>
                      <p className="text-sm font-semibold">{formatCurrency(c.amount || 0)}</p>
                    </div>
                    <Progress value={c.percentage || 0} className="mt-1.5 h-1.5" />
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle>Recent Transactions</CardTitle>
              <CardDescription>Your latest activity</CardDescription>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link to="/app/transactions">View all <ArrowRight className="ml-1 h-3.5 w-3.5" /></Link>
            </Button>
          </CardHeader>
          <CardContent className="space-y-1">
            {recent.isLoading ? (
              Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-14 w-full" />)
            ) : recent.isError ? (
              <ErrorState error={recent.error} onRetry={recent.refetch} />
            ) : recentList.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">No transactions yet</p>
            ) : (
              recentList.map((t, i) => (
                <div key={t.id || i} className="flex items-center gap-3 rounded-lg px-2 py-2 hover:bg-muted/50">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg text-white" style={{ backgroundColor: t.categoryColor || '#2563eb' }}>
                    {t.type === 'INCOME' ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="truncate text-sm font-medium">{t.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {t.category} · {PAYMENT_METHOD_LABELS[t.paymentMethod as keyof typeof PAYMENT_METHOD_LABELS] ?? t.paymentMethod} · {relativeTime(t.date)}
                    </p>
                  </div>
                  <p className={`text-sm font-semibold ${t.type === 'INCOME' ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
                    {t.type === 'INCOME' ? '+' : '-'}{formatCurrency(t.amount || 0)}
                  </p>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      {/* Top income categories */}
      <Card>
        <CardHeader>
          <CardTitle>Top Income Categories</CardTitle>
          <CardDescription>Your best sources of income</CardDescription>
        </CardHeader>
        <CardContent>
          {topIncome.isLoading ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-20" />)}
            </div>
          ) : topIncome.isError ? (
            <ErrorState error={topIncome.error} onRetry={topIncome.refetch} />
          ) : topIncomeList.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">No income data yet</p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {topIncomeList.map((c, i) => (
                <div key={c.id || i} className="rounded-xl border p-4">
                  <div className="flex items-center gap-2">
                    <div className="h-3 w-3 rounded-full" style={{ backgroundColor: c.color || '#2563eb' }} />
                    <p className="text-sm font-medium">{c.name}</p>
                  </div>
                  <p className="mt-2 text-xl font-bold">{formatCurrency(c.amount || 0)}</p>
                  <p className="text-xs text-muted-foreground">{c.count ?? 0} transactions</p>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function HealthScoreView({ score }: { score?: import('@/types/dashboard').HealthScore }) {
  if (!score || typeof score.score !== 'number') return null;
  const rating = score.rating || (score.score >= 75 ? 'EXCELLENT' : score.score >= 50 ? 'GOOD' : score.score >= 30 ? 'FAIR' : 'POOR');
  const ratingColors = {
    EXCELLENT: 'text-emerald-600',
    GOOD: 'text-blue-600',
    FAIR: 'text-amber-600',
    POOR: 'text-red-600',
  };
  const scoreColor = score.score >= 75 ? '#22c55e' : score.score >= 50 ? '#2563eb' : score.score >= 30 ? '#f59e0b' : '#ef4444';
  const factors = score.factors && typeof score.factors === 'object' ? score.factors : {};
  return (
    <div className="flex flex-col items-center py-2">
      <div className="relative flex h-28 w-28 items-center justify-center">
        <svg className="h-28 w-28 -rotate-90" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="42" fill="none" stroke="hsl(var(--muted))" strokeWidth="8" />
          <motion.circle
            cx="50" cy="50" r="42" fill="none" stroke={scoreColor} strokeWidth="8" strokeLinecap="round"
            strokeDasharray={2 * Math.PI * 42}
            initial={{ strokeDashoffset: 2 * Math.PI * 42 }}
            animate={{ strokeDashoffset: 2 * Math.PI * 42 * (1 - score.score / 100) }}
            transition={{ duration: 1, ease: 'easeOut' }}
          />
        </svg>
        <div className="absolute flex flex-col items-center">
          <span className="text-3xl font-bold">{score.score}</span>
          <span className="text-xs text-muted-foreground">/ 100</span>
        </div>
      </div>
      <Badge variant="outline" className={`mt-3 ${ratingColors[rating as keyof typeof ratingColors] ?? 'text-blue-600'}`}>{rating}</Badge>
      {score.recommendation && <p className="mt-3 text-center text-xs text-muted-foreground">{score.recommendation}</p>}
      <div className="mt-4 w-full space-y-2">
        {Object.entries(factors).map(([k, v]) => (
          <div key={k} className="flex items-center justify-between text-xs">
            <span className="capitalize text-muted-foreground">{k.replace(/([A-Z])/g, ' $1')}</span>
            <span className="font-medium">{Math.round(Number(v) || 0)}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}

