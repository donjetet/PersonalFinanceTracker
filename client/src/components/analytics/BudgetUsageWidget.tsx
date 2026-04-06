import { cn } from '@/lib/utils';
import { Card } from '@/components/ui/Card';
import { useCurrency } from '@/providers/CurrencyProvider';
import type { BudgetStatusItem } from '@/types';

interface Props {
  data: BudgetStatusItem[];
}

export function BudgetUsageWidget({ data }: Props) {
  const { formatCurrency } = useCurrency();
  if (data.length === 0) {
    return (
      <Card>
        <h3 className="mb-4 text-base font-semibold text-gray-900">Budget Status</h3>
        <div className="flex h-32 items-center justify-center text-gray-400 text-sm">
          No budgets set for this month
        </div>
      </Card>
    );
  }

  return (
    <Card>
      <h3 className="mb-4 text-base font-semibold text-gray-900">Budget Status</h3>
      <div className="space-y-3">
        {data.map((b) => {
          const capped = Math.min(b.percentage, 100);
          const color =
            b.percentage >= 100 ? 'bg-red-500' : b.percentage >= 75 ? 'bg-yellow-500' : 'bg-green-500';
          return (
            <div key={b.id}>
              <div className="flex items-center justify-between text-sm mb-1">
                <span className="text-gray-700">
                  {b.category.icon} {b.category.name}
                </span>
                <span className={cn('font-medium', b.isOverBudget ? 'text-red-600' : 'text-gray-600')}>
                  {formatCurrency(b.spent)} / {formatCurrency(b.amount)}
                </span>
              </div>
              <div className="h-2 w-full rounded-full bg-gray-100">
                <div
                  className={cn('h-2 rounded-full', color)}
                  style={{ width: `${capped}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
