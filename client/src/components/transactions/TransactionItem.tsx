import { Amount } from '@/components/common/Amount';
import { CategoryIcon } from '@/components/common/CategoryIcon';
import { cn, formatDateRelative } from '@/lib/utils';
import type { Transaction } from '@/types';

interface TransactionItemProps {
  transaction: Transaction;
  /** Row actions (edit/delete menu). Optional — the dashboard list is read-only. */
  actions?: React.ReactNode;
  className?: string;
}

/**
 * Compact transaction row. Used for the dashboard's recent list and as the
 * mobile presentation of the transactions table, so both read identically.
 */
export function TransactionItem({ transaction, actions, className }: TransactionItemProps) {
  return (
    <div className={cn('flex items-center gap-3 px-4 py-2.5 sm:px-5', className)}>
      <CategoryIcon
        icon={transaction.category.icon}
        name={transaction.category.name}
        color={transaction.category.color}
      />
      <div className="min-w-0 flex-1">
        <p className="truncate text-base font-medium text-ink-900">{transaction.description}</p>
        <p className="truncate text-xs text-ink-500">
          {transaction.category.name}
          <span aria-hidden="true"> &middot; </span>
          {formatDateRelative(transaction.date)}
        </p>
      </div>
      <Amount value={transaction.amount} type={transaction.type} />
      {actions}
    </div>
  );
}
