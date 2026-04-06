'use client';

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { Card } from '@/components/ui/Card';
import { useCurrency } from '@/providers/CurrencyProvider';
import type { SpendingTrendItem } from '@/types';

interface Props {
  data: SpendingTrendItem[];
}

export function IncomeVsExpenseChart({ data }: Props) {
  const { formatCurrency } = useCurrency();
  return (
    <Card>
      <h3 className="mb-4 text-base font-semibold text-gray-900">Income vs Expenses</h3>
      <ResponsiveContainer width="100%" height={260}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
          <XAxis dataKey="month" tick={{ fontSize: 12 }} />
          <YAxis tick={{ fontSize: 12 }} tickFormatter={(v) => formatCurrency(v)} />
          <Tooltip formatter={(value: number) => [formatCurrency(value)]} />
          <Legend />
          <Bar dataKey="income" fill="#22c55e" name="Income" radius={[4, 4, 0, 0]} />
          <Bar dataKey="expense" fill="#ef4444" name="Expenses" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </Card>
  );
}
