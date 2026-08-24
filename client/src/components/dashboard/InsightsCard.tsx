'use client';

import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  Lightbulb,
  PieChart,
  TrendingDown,
  TrendingUp,
  type LucideIcon,
} from 'lucide-react';
import { Card, CardHeader } from '@/components/ui/Card';
import { formatPercent, isCurrentMonth, percentChange } from '@/lib/utils';
import { useCurrency } from '@/providers/CurrencyProvider';
import type { AnalyticsSummary, BudgetStatusItem, CategoryBreakdownItem } from '@/types';

type Tone = 'positive' | 'negative' | 'caution' | 'neutral';

interface Insight {
  id: string;
  icon: LucideIcon;
  tone: Tone;
  text: React.ReactNode;
}

const TONE_CLASSES: Record<Tone, string> = {
  positive: 'bg-positive-50 text-positive-600',
  negative: 'bg-negative-50 text-negative-600',
  caution: 'bg-caution-50 text-caution-600',
  neutral: 'bg-ink-100 text-ink-500',
};

interface Props {
  summary: AnalyticsSummary;
  breakdown: CategoryBreakdownItem[];
  budgets: BudgetStatusItem[];
  month: number;
  year: number;
  /** Lay the insights out side by side when the card spans the full width. */
  columns?: boolean;
}

const MAX_INSIGHTS = 3;

/**
 * Plain-language read-outs derived from data already on the page. Ordered by
 * how much they should change what the user does next.
 */
export function InsightsCard({ summary, breakdown, budgets, month, year, columns }: Props) {
  const { formatCurrency } = useCurrency();
  const insights: Insight[] = [];

  const overBudget = budgets.filter((budget) => budget.isOverBudget);
  const nearLimit = budgets.filter(
    (budget) => !budget.isOverBudget && budget.percentage >= 80,
  );

  if (overBudget.length > 0) {
    insights.push({
      id: 'over-budget',
      icon: AlertTriangle,
      tone: 'negative',
      text: (
        <>
          <strong className="font-semibold text-ink-900">
            {overBudget.length === 1
              ? `${overBudget[0].category.name} is over budget`
              : `${overBudget.length} budgets are over limit`}
          </strong>{' '}
          by{' '}
          {formatCurrency(
            overBudget.reduce((sum, budget) => sum + (budget.spent - budget.amount), 0),
          )}{' '}
          in total.
        </>
      ),
    });
  } else if (nearLimit.length > 0) {
    insights.push({
      id: 'near-limit',
      icon: AlertTriangle,
      tone: 'caution',
      text: (
        <>
          <strong className="font-semibold text-ink-900">
            {nearLimit.length === 1 ? nearLimit[0].category.name : `${nearLimit.length} budgets`}
          </strong>{' '}
          {nearLimit.length === 1 ? 'has' : 'have'} passed 80% of the monthly limit.
        </>
      ),
    });
  }

  const expenseChange = percentChange(summary.totalExpenses, summary.previous.totalExpenses);
  if (expenseChange !== null && Math.abs(expenseChange) >= 5) {
    const isUp = expenseChange > 0;
    insights.push({
      id: 'expense-change',
      icon: isUp ? TrendingUp : TrendingDown,
      tone: isUp ? 'caution' : 'positive',
      text: (
        <>
          Spending is{' '}
          <strong className="font-semibold text-ink-900">
            {formatPercent(Math.abs(expenseChange), Math.abs(expenseChange) < 10 ? 1 : 0)}{' '}
            {isUp ? 'higher' : 'lower'}
          </strong>{' '}
          than last month ({formatCurrency(summary.previous.totalExpenses)}).
        </>
      ),
    });
  }

  const top = breakdown[0];
  if (top && top.percentage >= 25) {
    insights.push({
      id: 'top-category',
      icon: PieChart,
      tone: 'neutral',
      text: (
        <>
          <strong className="font-semibold text-ink-900">{top.name}</strong> is your largest
          expense at {formatPercent(top.percentage)} of the month&apos;s spending.
        </>
      ),
    });
  }

  // Only meaningful while the month is still running.
  if (isCurrentMonth(month, year) && summary.totalExpenses > 0) {
    const today = new Date();
    const daysElapsed = today.getDate();
    const daysInMonth = new Date(year, month, 0).getDate();
    if (daysElapsed >= 5 && daysElapsed < daysInMonth) {
      const projected = (summary.totalExpenses / daysElapsed) * daysInMonth;
      insights.push({
        id: 'projection',
        icon: CalendarClock,
        tone: 'neutral',
        text: (
          <>
            At this pace you&apos;ll spend about{' '}
            <strong className="font-semibold text-ink-900">{formatCurrency(projected)}</strong> by
            month end.
          </>
        ),
      });
    }
  }

  if (summary.totalIncome > 0 && summary.savingsRate >= 20) {
    insights.push({
      id: 'savings',
      icon: CheckCircle2,
      tone: 'positive',
      text: (
        <>
          You kept{' '}
          <strong className="font-semibold text-ink-900">
            {formatPercent(summary.savingsRate)}
          </strong>{' '}
          of your income this month.
        </>
      ),
    });
  }

  if (insights.length === 0) {
    insights.push({
      id: 'empty',
      icon: Lightbulb,
      tone: 'neutral',
      text: 'Add a few more transactions and budgets to unlock trends for this month.',
    });
  }

  return (
    <Card>
      <CardHeader as="h2" title="Insights" />
      <ul
        className={
          columns
            ? 'mt-3 grid gap-x-6 gap-y-2.5 md:grid-cols-3'
            : 'mt-3 space-y-2.5'
        }
      >
        {insights.slice(0, MAX_INSIGHTS).map((insight) => (
          <li key={insight.id} className="flex gap-2.5">
            <span
              aria-hidden="true"
              className={`flex h-6 w-6 shrink-0 items-center justify-center rounded ${TONE_CLASSES[insight.tone]}`}
            >
              <insight.icon className="h-3.5 w-3.5" />
            </span>
            <p className="text-sm leading-6 text-ink-600">{insight.text}</p>
          </li>
        ))}
      </ul>
    </Card>
  );
}
