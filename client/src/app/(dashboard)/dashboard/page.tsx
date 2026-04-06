'use client';

import { Topbar } from '@/components/layout/Topbar';
import { SummaryCards } from '@/components/analytics/SummaryCards';
import { SpendingTrendChart } from '@/components/analytics/SpendingTrendChart';
import { CategoryBreakdownChart } from '@/components/analytics/CategoryBreakdownChart';
import { IncomeVsExpenseChart } from '@/components/analytics/IncomeVsExpenseChart';
import { BudgetUsageWidget } from '@/components/analytics/BudgetUsageWidget';
import { PageSpinner } from '@/components/ui/Spinner';
import {
  useAnalyticsSummary,
  useSpendingTrend,
  useCategoryBreakdown,
  useBudgetStatus,
} from '@/hooks/useAnalytics';
import { getCurrentMonthYear, getMonthName } from '@/lib/utils';

export default function DashboardPage() {
  const { month, year } = getCurrentMonthYear();
  const { data: summary, isLoading: summaryLoading } = useAnalyticsSummary(month, year);
  const { data: trend } = useSpendingTrend(6);
  const { data: breakdown } = useCategoryBreakdown(month, year);
  const { data: budgetStatus } = useBudgetStatus(month, year);

  return (
    <div>
      <Topbar title={`Dashboard — ${getMonthName(month, year)}`} />
      <div className="p-4 sm:p-6 space-y-4 sm:space-y-6">
        {summaryLoading || !summary ? (
          <PageSpinner />
        ) : (
          <SummaryCards summary={summary} />
        )}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {trend && <SpendingTrendChart data={trend} />}
          {breakdown && <CategoryBreakdownChart data={breakdown} />}
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {trend && <IncomeVsExpenseChart data={trend} />}
          {budgetStatus && <BudgetUsageWidget data={budgetStatus} />}
        </div>
      </div>
    </div>
  );
}
