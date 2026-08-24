'use client';

import { Plus } from 'lucide-react';
import { useState } from 'react';
import { MonthNav } from '@/components/common/MonthNav';
import { BudgetStatusCard } from '@/components/dashboard/BudgetStatusCard';
import { CategorySpendCard } from '@/components/dashboard/CategorySpendCard';
import { InsightsCard } from '@/components/dashboard/InsightsCard';
import {
  MonthlyOverviewChart,
  type TrendRange,
} from '@/components/dashboard/MonthlyOverviewChart';
import { RecentTransactionsCard } from '@/components/dashboard/RecentTransactionsCard';
import { SummaryTiles, SummaryTilesSkeleton } from '@/components/dashboard/SummaryTiles';
import { PageBody, PageHeader } from '@/components/layout/PageHeader';
import { TransactionForm } from '@/components/transactions/TransactionForm';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Modal } from '@/components/ui/Modal';
import { Skeleton } from '@/components/ui/Skeleton';
import {
  useAnalyticsSummary,
  useBudgetStatus,
  useCategoryBreakdown,
  useSpendingTrend,
} from '@/hooks/useAnalytics';
import { useTransactions } from '@/hooks/useTransactions';
import { getCurrentMonthYear } from '@/lib/utils';

const RECENT_LIMIT = 6;

export default function DashboardPage() {
  const [period, setPeriod] = useState(getCurrentMonthYear);
  const [range, setRange] = useState<TrendRange>('6');
  const [isAdding, setIsAdding] = useState(false);

  const { month, year } = period;
  const { data: summary, isLoading: summaryLoading } = useAnalyticsSummary(month, year);
  const { data: trend } = useSpendingTrend(Number(range), month, year);
  const { data: breakdown } = useCategoryBreakdown(month, year);
  const { data: budgetStatus } = useBudgetStatus(month, year);
  const { data: recent, isLoading: recentLoading } = useTransactions({
    limit: RECENT_LIMIT,
    page: 1,
  });

  return (
    <>
      <PageHeader
        title="Dashboard"
        description="Your income, spending and budgets at a glance"
        actions={
          <Button icon={Plus} onClick={() => setIsAdding(true)}>
            <span className="hidden sm:inline">Add transaction</span>
            <span className="sm:hidden">Add</span>
          </Button>
        }
      >
        <MonthNav month={month} year={year} onChange={setPeriod} />
      </PageHeader>

      <PageBody className="space-y-3 sm:space-y-4">
        {summaryLoading || !summary ? <SummaryTilesSkeleton /> : <SummaryTiles summary={summary} />}

        {summary && (
          <InsightsCard
            columns
            summary={summary}
            breakdown={breakdown ?? []}
            budgets={budgetStatus ?? []}
            month={month}
            year={year}
          />
        )}

        <div className="grid gap-3 sm:gap-4 lg:grid-cols-3">
          <div className="min-w-0 lg:col-span-2">
            {trend ? (
              <MonthlyOverviewChart data={trend} range={range} onRangeChange={setRange} />
            ) : (
              <ChartPlaceholder />
            )}
          </div>
          <div className="min-w-0">{breakdown ? <CategorySpendCard data={breakdown} /> : <ChartPlaceholder />}</div>
        </div>

        <div className="grid gap-3 sm:gap-4 lg:grid-cols-3">
          <div className="min-w-0 lg:col-span-2">
            <RecentTransactionsCard
              transactions={recent?.items ?? []}
              isLoading={recentLoading}
              onAdd={() => setIsAdding(true)}
            />
          </div>
          <div className="min-w-0">{budgetStatus ? <BudgetStatusCard data={budgetStatus} /> : <ChartPlaceholder />}</div>
        </div>
      </PageBody>

      <Modal
        isOpen={isAdding}
        onClose={() => setIsAdding(false)}
        title="Add transaction"
        description="Record income or an expense."
      >
        <TransactionForm onSuccess={() => setIsAdding(false)} onCancel={() => setIsAdding(false)} />
      </Modal>
    </>
  );
}

function ChartPlaceholder() {
  return (
    <Card className="space-y-3">
      <Skeleton className="h-4 w-40" />
      <Skeleton className="h-3 w-28" />
      <Skeleton className="h-56 w-full" />
    </Card>
  );
}
