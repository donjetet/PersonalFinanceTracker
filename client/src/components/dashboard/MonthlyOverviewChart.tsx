'use client';

import { BarChart3 } from 'lucide-react';
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Card, CardHeader } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { axisProps, chart } from '@/lib/chartTheme';
import { useCurrency } from '@/providers/CurrencyProvider';
import type { SpendingTrendItem } from '@/types';
import { ChartLegend, ChartTooltip } from './ChartTooltip';

export type TrendRange = '6' | '12';

interface Props {
  data: SpendingTrendItem[];
  range: TrendRange;
  onRangeChange: (range: TrendRange) => void;
}

const LEGEND = [
  { label: 'Income', color: chart.income },
  { label: 'Expenses', color: chart.expense },
  { label: 'Net', color: chart.net },
];

/**
 * Income against expenses per month, with net laid over the top. One chart
 * instead of the previous two — the comparison and the trend read together.
 */
export function MonthlyOverviewChart({ data, range, onRangeChange }: Props) {
  const { formatCurrency, formatCompact } = useCurrency();
  const rows = data.map((item) => ({ ...item, net: item.income - item.expense }));
  const hasData = rows.some((row) => row.income > 0 || row.expense > 0);

  return (
    <Card flush className="flex flex-col">
      <div className="flex flex-wrap items-start justify-between gap-3 p-4 pb-3 sm:p-5 sm:pb-3">
        <CardHeader
          as="h2"
          title="Monthly overview"
          description="Income against expenses, with net saved"
        />
        <SegmentedControl
          label="Chart range"
          size="sm"
          value={range}
          onChange={onRangeChange}
          options={[
            { value: '6', label: '6M' },
            { value: '12', label: '12M' },
          ]}
        />
      </div>

      {hasData ? (
        <>
          <ChartLegend items={LEGEND} className="px-4 pb-2 sm:px-5" />
          <div className="px-1 pb-3 pt-1">
            <ResponsiveContainer width="100%" height={264}>
              <ComposedChart data={rows} margin={{ top: 4, right: 12, bottom: 0, left: 4 }}>
                <CartesianGrid vertical={false} stroke={chart.grid} />
                <XAxis dataKey="month" {...axisProps} dy={4} />
                <YAxis
                  {...axisProps}
                  width={56}
                  tickFormatter={(value: number) => formatCompact(value)}
                />
                <Tooltip
                  cursor={{ fill: chart.grid, opacity: 0.6 }}
                  content={
                    <ChartTooltip
                      format={formatCurrency}
                      footer={(payload) => {
                        const income = payload.find((p) => p.dataKey === 'income')?.value ?? 0;
                        const expense = payload.find((p) => p.dataKey === 'expense')?.value ?? 0;
                        const net = income - expense;
                        return (
                          <p className="flex items-center justify-between gap-4 text-xs">
                            <span className="text-ink-600">Net</span>
                            <span
                              className={
                                net < 0
                                  ? 'tabular font-semibold text-negative-600'
                                  : 'tabular font-semibold text-positive-600'
                              }
                            >
                              {net < 0 ? '-' : '+'}
                              {formatCurrency(Math.abs(net))}
                            </span>
                          </p>
                        );
                      }}
                    />
                  }
                />
                <Bar
                  dataKey="income"
                  name="Income"
                  fill={chart.income}
                  radius={[3, 3, 0, 0]}
                  maxBarSize={22}
                />
                <Bar
                  dataKey="expense"
                  name="Expenses"
                  fill={chart.expense}
                  radius={[3, 3, 0, 0]}
                  maxBarSize={22}
                />
                <Line
                  type="monotone"
                  dataKey="net"
                  name="Net"
                  stroke={chart.net}
                  strokeWidth={2}
                  dot={{ r: 2.5, fill: chart.net, strokeWidth: 0 }}
                  activeDot={{ r: 4 }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </>
      ) : (
        <EmptyState
          icon={BarChart3}
          title="Nothing to chart yet"
          description={`No income or expenses recorded in the last ${range} months.`}
        />
      )}
    </Card>
  );
}
