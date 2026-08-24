'use client';

import { ArrowRight, Plus, Receipt } from 'lucide-react';
import { TransactionItem } from '@/components/transactions/TransactionItem';
import { Button, LinkButton } from '@/components/ui/Button';
import { Card, CardHeader } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { Skeleton } from '@/components/ui/Skeleton';
import type { Transaction } from '@/types';

interface Props {
  transactions: Transaction[];
  isLoading?: boolean;
  onAdd: () => void;
}

/** The latest activity, so the dashboard shows movement and not just totals. */
export function RecentTransactionsCard({ transactions, isLoading, onAdd }: Props) {
  return (
    <Card flush className="flex flex-col">
      <div className="p-4 pb-3 sm:p-5 sm:pb-3">
        <CardHeader as="h2" title="Recent transactions" description="Your latest activity" />
      </div>

      {isLoading ? (
        <ul className="border-t border-ink-200">
          {Array.from({ length: 5 }).map((_, index) => (
            <li key={index} className="flex items-center gap-3 px-4 py-3 sm:px-5">
              <Skeleton className="h-8 w-8 rounded-md" />
              <div className="flex-1 space-y-1.5">
                <Skeleton className="h-3.5 w-40" />
                <Skeleton className="h-3 w-24" />
              </div>
              <Skeleton className="h-4 w-16" />
            </li>
          ))}
        </ul>
      ) : transactions.length === 0 ? (
        <EmptyState
          icon={Receipt}
          title="No transactions yet"
          description="Record your first income or expense to start tracking."
          action={
            <Button icon={Plus} onClick={onAdd}>
              Add transaction
            </Button>
          }
        />
      ) : (
        <ul className="divide-y divide-ink-100 border-t border-ink-200">
          {transactions.map((transaction) => (
            <li key={transaction.id}>
              <TransactionItem transaction={transaction} />
            </li>
          ))}
        </ul>
      )}

      <div className="mt-auto border-t border-ink-200 p-2">
        <LinkButton href="/transactions" variant="ghost" size="sm" fullWidth iconAfter={ArrowRight}>
          View all transactions
        </LinkButton>
      </div>
    </Card>
  );
}
