'use client';

import { ArrowRight, Target } from 'lucide-react';
import { CategoryIcon } from '@/components/common/CategoryIcon';
import { LinkButton } from '@/components/ui/Button';
import { Card, CardHeader } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { Progress } from '@/components/ui/Progress';
import { formatPercent } from '@/lib/utils';
import { useCurrency } from '@/providers/CurrencyProvider';
import type { BudgetStatusItem } from '@/types';

const VISIBLE = 4;

function toneFor(percentage: number) {
  if (percentage >= 100) return 'negative' as const;
  if (percentage >= 80) return 'caution' as const;
  return 'positive' as const;
}

/**
 * Budget progress, worst first — the ones at risk are the reason to look.
 */
export function BudgetStatusCard({ data }: { data: BudgetStatusItem[] }) {
  const { formatCurrency } = useCurrency();

  if (data.length === 0) {
    return (
      <Card flush className="flex flex-col">
        <div className="p-4 pb-0 sm:p-5 sm:pb-0">
          <CardHeader as="h2" title="Budgets" />
        </div>
        <EmptyState
          icon={Target}
          title="No budgets this month"
          description="Set a monthly limit on a category to track it here."
          action={
            <LinkButton href="/budgets" iconAfter={ArrowRight}>
              Set a budget
            </LinkButton>
          }
        />
      </Card>
    );
  }

  const sorted = [...data].sort((a, b) => b.percentage - a.percentage);
  const visible = sorted.slice(0, VISIBLE);
  const overCount = sorted.filter((item) => item.isOverBudget).length;

  return (
    <Card flush className="flex flex-col">
      <div className="p-4 pb-3 sm:p-5 sm:pb-3">
        <CardHeader
          as="h2"
          title="Budgets"
          description={
            overCount > 0
              ? `${overCount} of ${sorted.length} over limit`
              : `${sorted.length} tracked this month`
          }
        />
      </div>

      <ul className="divide-y divide-ink-100 border-t border-ink-200">
        {visible.map((budget) => {
          const tone = toneFor(budget.percentage);
          return (
            <li key={budget.id} className="px-4 py-3 sm:px-5">
              <div className="flex items-center gap-2.5">
                <CategoryIcon
                  icon={budget.category.icon}
                  name={budget.category.name}
                  color={budget.category.color}
                  size="sm"
                />
                <span className="min-w-0 flex-1 truncate text-sm font-medium text-ink-800">
                  {budget.category.name}
                </span>
                <span
                  className={
                    tone === 'negative'
                      ? 'tabular text-xs font-semibold text-negative-600'
                      : tone === 'caution'
                        ? 'tabular text-xs font-semibold text-caution-600'
                        : 'tabular text-xs font-semibold text-ink-600'
                  }
                >
                  {formatPercent(budget.percentage)}
                </span>
              </div>
              <Progress
                className="mt-2"
                size="sm"
                value={budget.percentage}
                tone={tone}
                label={`${budget.category.name} budget used`}
                valueText={`${formatCurrency(budget.spent)} of ${formatCurrency(budget.amount)} used`}
              />
              <p className="tabular mt-1.5 text-xs text-ink-500">
                {formatCurrency(budget.spent)} of {formatCurrency(budget.amount)}
                {budget.isOverBudget && (
                  <span className="font-medium text-negative-600">
                    {' '}
                    &middot; {formatCurrency(budget.spent - budget.amount)} over
                  </span>
                )}
              </p>
            </li>
          );
        })}
      </ul>

      <div className="mt-auto border-t border-ink-200 p-2">
        <LinkButton href="/budgets" variant="ghost" size="sm" fullWidth iconAfter={ArrowRight}>
          {sorted.length > VISIBLE ? `View all ${sorted.length} budgets` : 'Manage budgets'}
        </LinkButton>
      </div>
    </Card>
  );
}
