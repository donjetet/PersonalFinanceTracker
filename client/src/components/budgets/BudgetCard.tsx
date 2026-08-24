'use client';

import { MoreHorizontal, Pencil, Trash2 } from 'lucide-react';
import { CategoryIcon } from '@/components/common/CategoryIcon';
import { IconButton } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { DropdownItem, DropdownMenu } from '@/components/ui/DropdownMenu';
import { Progress } from '@/components/ui/Progress';
import { formatPercent } from '@/lib/utils';
import { useCurrency } from '@/providers/CurrencyProvider';
import type { Budget } from '@/types';

interface Props {
  budget: Budget;
  onEdit: () => void;
  onDelete: () => void;
}

export function BudgetCard({ budget, onEdit, onDelete }: Props) {
  const { formatCurrency } = useCurrency();
  const percentage = budget.amount > 0 ? (budget.spent / budget.amount) * 100 : 0;
  const remaining = budget.amount - budget.spent;
  const isOver = remaining < 0;
  const tone = isOver ? 'negative' : percentage >= 80 ? 'caution' : 'positive';

  return (
    <Card>
      <div className="flex items-start gap-3">
        <CategoryIcon
          icon={budget.category.icon}
          name={budget.category.name}
          color={budget.category.color}
        />
        <div className="min-w-0 flex-1">
          <p className="truncate text-base font-medium text-ink-900">{budget.category.name}</p>
          <p className="tabular text-xs text-ink-500">
            {formatCurrency(budget.spent)} of {formatCurrency(budget.amount)}
          </p>
        </div>
        <DropdownMenu
          trigger={(triggerProps) => (
            <IconButton
              {...triggerProps}
              label={`Actions for the ${budget.category.name} budget`}
              icon={MoreHorizontal}
              size="sm"
            />
          )}
        >
          <DropdownItem icon={Pencil} onClick={onEdit}>
            Edit limit
          </DropdownItem>
          <DropdownItem icon={Trash2} tone="danger" onClick={onDelete}>
            Remove budget
          </DropdownItem>
        </DropdownMenu>
      </div>

      <Progress
        className="mt-3"
        value={percentage}
        tone={tone}
        label={`${budget.category.name} budget used`}
        valueText={`${formatCurrency(budget.spent)} of ${formatCurrency(budget.amount)} used`}
      />

      <div className="mt-2 flex items-baseline justify-between gap-2">
        <span
          className={
            tone === 'negative'
              ? 'tabular text-sm font-semibold text-negative-600'
              : tone === 'caution'
                ? 'tabular text-sm font-semibold text-caution-600'
                : 'tabular text-sm font-semibold text-ink-700'
          }
        >
          {formatPercent(percentage)} used
        </span>
        <span className="tabular text-xs text-ink-500">
          {isOver
            ? `${formatCurrency(Math.abs(remaining))} over limit`
            : `${formatCurrency(remaining)} left`}
        </span>
      </div>
    </Card>
  );
}
