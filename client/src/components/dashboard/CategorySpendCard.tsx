'use client';

import { ArrowRight, PieChart as PieChartIcon } from 'lucide-react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { CategoryIcon } from '@/components/common/CategoryIcon';
import { LinkButton } from '@/components/ui/Button';
import { Card, CardHeader } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { paletteColor } from '@/lib/chartTheme';
import { formatPercent } from '@/lib/utils';
import { useCurrency } from '@/providers/CurrencyProvider';
import type { CategoryBreakdownItem } from '@/types';
import { ChartTooltip } from './ChartTooltip';

const VISIBLE_ROWS = 5;

/**
 * Where the month's money went. The donut shows concentration, the list gives
 * the detail — the two answer different questions about the same data.
 */
export function CategorySpendCard({ data }: { data: CategoryBreakdownItem[] }) {
  const { formatCurrency } = useCurrency();

  if (data.length === 0) {
    return (
      <Card flush className="flex flex-col">
        <div className="p-4 pb-0 sm:p-5 sm:pb-0">
          <CardHeader as="h2" title="Spending by category" />
        </div>
        <EmptyState
          icon={PieChartIcon}
          title="No expenses this month"
          description="Add an expense to see how your spending splits up."
        />
      </Card>
    );
  }

  const slices = data.map((item, index) => ({
    ...item,
    fill: item.color || paletteColor(index),
  }));
  const total = slices.reduce((sum, item) => sum + item.amount, 0);
  const visible = slices.slice(0, VISIBLE_ROWS);
  const hidden = slices.slice(VISIBLE_ROWS);
  const hiddenTotal = hidden.reduce((sum, item) => sum + item.amount, 0);

  return (
    <Card flush className="flex flex-col">
      <div className="p-4 pb-2 sm:p-5 sm:pb-2">
        <CardHeader
          as="h2"
          title="Spending by category"
          description={`${data.length} ${data.length === 1 ? 'category' : 'categories'} this month`}
        />
      </div>

      <div className="relative mx-auto h-40 w-40 shrink-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={slices}
              dataKey="amount"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={50}
              outerRadius={76}
              paddingAngle={1.5}
              stroke="none"
            >
              {slices.map((slice) => (
                <Cell key={slice.categoryId} fill={slice.fill} />
              ))}
            </Pie>
            <Tooltip content={<ChartTooltip format={formatCurrency} />} />
          </PieChart>
        </ResponsiveContainer>
        {/* Centre label: the total the slices add up to. */}
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xs uppercase text-ink-400">Total</span>
          <span className="tabular text-base font-semibold text-ink-900">
            {formatCurrency(total)}
          </span>
        </div>
      </div>

      <ul className="mt-3 divide-y divide-ink-100 border-t border-ink-200">
        {visible.map((item) => (
          <li key={item.categoryId} className="flex items-center gap-2.5 px-4 py-2 sm:px-5">
            <CategoryIcon icon={item.icon} name={item.name} color={item.color} size="sm" />
            <span className="min-w-0 flex-1 truncate text-sm text-ink-700">{item.name}</span>
            <span className="tabular text-xs text-ink-500">{formatPercent(item.percentage)}</span>
            <span className="tabular w-20 text-right text-sm font-medium text-ink-900">
              {formatCurrency(item.amount)}
            </span>
          </li>
        ))}
        {hidden.length > 0 && (
          <li className="flex items-center gap-2.5 px-4 py-2 sm:px-5">
            <span
              aria-hidden="true"
              className="h-6 w-6 shrink-0 rounded bg-ink-100"
            />
            <span className="min-w-0 flex-1 truncate text-sm text-ink-500">
              {hidden.length} more {hidden.length === 1 ? 'category' : 'categories'}
            </span>
            <span className="tabular w-20 text-right text-sm font-medium text-ink-700">
              {formatCurrency(hiddenTotal)}
            </span>
          </li>
        )}
      </ul>

      <div className="border-t border-ink-200 p-2">
        <LinkButton
          href="/transactions?type=EXPENSE"
          variant="ghost"
          size="sm"
          fullWidth
          iconAfter={ArrowRight}
        >
          View all expenses
        </LinkButton>
      </div>
    </Card>
  );
}
