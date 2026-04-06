'use client';

import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Card } from '@/components/ui/Card';
import { useCurrency } from '@/providers/CurrencyProvider';
import type { CategoryBreakdownItem } from '@/types';

interface Props {
  data: CategoryBreakdownItem[];
}

export function CategoryBreakdownChart({ data }: Props) {
  const { formatCurrency } = useCurrency();
  if (data.length === 0) {
    return (
      <Card>
        <h3 className="mb-4 text-base font-semibold text-gray-900">Expense Breakdown</h3>
        <div className="flex h-48 items-center justify-center text-gray-400 text-sm">
          No expense data this month
        </div>
      </Card>
    );
  }

  return (
    <Card>
      <h3 className="mb-4 text-base font-semibold text-gray-900">Expense Breakdown</h3>
      <ResponsiveContainer width="100%" height={260}>
        <PieChart>
          <Pie
            data={data}
            dataKey="amount"
            nameKey="name"
            cx="50%"
            cy="50%"
            outerRadius={90}
            label={({ name, percentage }) => `${name} ${percentage.toFixed(0)}%`}
            labelLine={false}
          >
            {data.map((entry) => (
              <Cell key={entry.categoryId} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip formatter={(value: number) => formatCurrency(value)} />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </Card>
  );
}
