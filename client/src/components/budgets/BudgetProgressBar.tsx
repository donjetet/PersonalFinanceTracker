import { cn } from '@/lib/utils';
import { useCurrency } from '@/providers/CurrencyProvider';
import type { Budget } from '@/types';

interface Props {
  budget: Budget;
  onEdit: () => void;
  onDelete: () => void;
}

export function BudgetProgressBar({ budget, onEdit, onDelete }: Props) {
  const { formatCurrency } = useCurrency();
  const percentage = budget.amount > 0 ? (budget.spent / budget.amount) * 100 : 0;
  const capped = Math.min(percentage, 100);

  const barColor =
    percentage >= 100 ? 'bg-red-500' : percentage >= 75 ? 'bg-yellow-500' : 'bg-green-500';

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <span
            className="flex h-8 w-8 items-center justify-center rounded-full text-sm"
            style={{ backgroundColor: budget.category.color + '22' }}
          >
            {budget.category.icon}
          </span>
          <div>
            <p className="font-medium text-gray-900">{budget.category.name}</p>
            <p className="text-xs text-gray-500">
              {formatCurrency(budget.spent)} / {formatCurrency(budget.amount)}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span
            className={cn(
              'text-sm font-semibold',
              percentage >= 100
                ? 'text-red-600'
                : percentage >= 75
                  ? 'text-yellow-600'
                  : 'text-green-600',
            )}
          >
            {percentage.toFixed(0)}%
          </span>
          <button
            onClick={onEdit}
            className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
          >
            ✏️
          </button>
          <button
            onClick={onDelete}
            className="rounded p-1 text-gray-400 hover:bg-red-50 hover:text-red-600"
          >
            🗑️
          </button>
        </div>
      </div>
      <div className="h-2 w-full rounded-full bg-gray-100">
        <div
          className={cn('h-2 rounded-full transition-all', barColor)}
          style={{ width: `${capped}%` }}
        />
      </div>
      {percentage >= 100 && (
        <p className="mt-1 text-xs text-red-600">
          Over budget by {formatCurrency(budget.spent - budget.amount)}
        </p>
      )}
    </div>
  );
}
