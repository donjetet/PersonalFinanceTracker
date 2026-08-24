'use client';

import { PiggyBank, TrendingDown, TrendingUp, Wallet } from 'lucide-react';
import { Amount, Balance } from '@/components/common/Amount';
import { formatPercent, pluralize } from '@/lib/utils';
import type { AnalyticsSummary } from '@/types';
import { StatTile, StatTileSkeleton } from './StatTile';

/**
 * The four numbers that answer "how am I doing this month" at a glance:
 * what I have, what came in, what went out, what I kept.
 */
export function SummaryTiles({ summary }: { summary: AnalyticsSummary }) {
  const savingsTone =
    summary.savingsRate >= 20 ? 'positive' : summary.savingsRate >= 0 ? 'caution' : 'negative';

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <StatTile
        label="Total balance"
        icon={Wallet}
        hint="Every income and expense recorded up to the end of this period."
        value={<Balance value={summary.balance} size="xl" />}
        footnote={
          <span className="text-ink-500">
            {summary.transactionCount} {pluralize(summary.transactionCount, 'transaction')} this
            month
          </span>
        }
      />
      <StatTile
        label="Income"
        icon={TrendingUp}
        value={<Amount value={summary.totalIncome} type="INCOME" size="xl" />}
        current={summary.totalIncome}
        previous={summary.previous.totalIncome}
        goodDirection="up"
      />
      <StatTile
        label="Expenses"
        icon={TrendingDown}
        value={<Amount value={summary.totalExpenses} type="EXPENSE" size="xl" />}
        current={summary.totalExpenses}
        previous={summary.previous.totalExpenses}
        goodDirection="down"
      />
      <StatTile
        label="Saved"
        icon={PiggyBank}
        hint="Income minus expenses for this month."
        value={<Balance value={summary.net} size="xl" />}
        footnote={
          <span
            className={
              savingsTone === 'positive'
                ? 'font-medium text-positive-600'
                : savingsTone === 'caution'
                  ? 'font-medium text-caution-600'
                  : 'font-medium text-negative-600'
            }
          >
            {summary.totalIncome > 0
              ? `${formatPercent(summary.savingsRate, 1)} of income kept`
              : 'No income recorded'}
          </span>
        }
      />
    </div>
  );
}

export function SummaryTilesSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {Array.from({ length: 4 }).map((_, index) => (
        <StatTileSkeleton key={index} />
      ))}
    </div>
  );
}
