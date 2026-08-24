'use client';

import { MoreHorizontal, Pencil, Receipt, SearchX, Trash2 } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { Amount } from '@/components/common/Amount';
import { CategoryIcon } from '@/components/common/CategoryIcon';
import { Button, IconButton } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { DropdownItem, DropdownMenu } from '@/components/ui/DropdownMenu';
import { EmptyState } from '@/components/ui/EmptyState';
import { Modal } from '@/components/ui/Modal';
import { Skeleton } from '@/components/ui/Skeleton';
import {
  SortableTh,
  Table,
  TableWrap,
  Td,
  Th,
  Tr,
  type SortDirection,
} from '@/components/ui/Table';
import { useDeleteTransaction } from '@/hooks/useTransactions';
import { cn, errorMessage, formatDate, formatDateRelative } from '@/lib/utils';
import type { Transaction, TransactionSortField } from '@/types';
import { TransactionForm } from './TransactionForm';
import { TransactionItem } from './TransactionItem';

interface Props {
  transactions: Transaction[];
  isLoading: boolean;
  /** Dimmed while a refetch is in flight, so the list never blanks out. */
  isRefreshing?: boolean;
  sortBy: TransactionSortField;
  sortOrder: SortDirection;
  onSort: (field: TransactionSortField) => void;
  isFiltered: boolean;
  onClearFilters: () => void;
  onAdd: () => void;
}

export function TransactionList({
  transactions,
  isLoading,
  isRefreshing,
  sortBy,
  sortOrder,
  onSort,
  isFiltered,
  onClearFilters,
  onAdd,
}: Props) {
  const [editing, setEditing] = useState<Transaction | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Transaction | null>(null);
  const deleteMutation = useDeleteTransaction();

  const handleDelete = async () => {
    if (!pendingDelete) return;
    try {
      await deleteMutation.mutateAsync(pendingDelete.id);
      toast.success('Transaction deleted');
      setPendingDelete(null);
    } catch (err) {
      toast.error(errorMessage(err, 'Could not delete the transaction'));
    }
  };

  if (isLoading) return <ListSkeleton />;

  if (transactions.length === 0) {
    return (
      <div className="rounded-lg border border-ink-200 bg-white shadow-xs">
        {isFiltered ? (
          <EmptyState
            icon={SearchX}
            title="No matching transactions"
            description="Nothing matches the current filters. Try widening the date range or clearing them."
            action={
              <Button variant="secondary" onClick={onClearFilters}>
                Clear filters
              </Button>
            }
          />
        ) : (
          <EmptyState
            icon={Receipt}
            title="No transactions yet"
            description="Add your first income or expense, or import a CSV to get started."
            action={<Button onClick={onAdd}>Add transaction</Button>}
          />
        )}
      </div>
    );
  }

  const rowActions = (transaction: Transaction) => (
    <DropdownMenu
      trigger={(triggerProps) => (
        <IconButton
          {...triggerProps}
          label={`Actions for ${transaction.description}`}
          icon={MoreHorizontal}
          size="sm"
        />
      )}
    >
      <DropdownItem icon={Pencil} onClick={() => setEditing(transaction)}>
        Edit
      </DropdownItem>
      <DropdownItem icon={Trash2} tone="danger" onClick={() => setPendingDelete(transaction)}>
        Delete
      </DropdownItem>
    </DropdownMenu>
  );

  const sortHandler = (key: string) => onSort(key as TransactionSortField);

  return (
    <>
      <div className={cn('transition-opacity', isRefreshing && 'opacity-60')}>
        {/* Phone: a list reads better than a table scrolled sideways. */}
        <ul className="divide-y divide-ink-100 overflow-hidden rounded-lg border border-ink-200 bg-white shadow-xs md:hidden">
          {transactions.map((transaction) => (
            <li key={transaction.id}>
              <TransactionItem
                transaction={transaction}
                actions={<div className="ml-1">{rowActions(transaction)}</div>}
              />
            </li>
          ))}
        </ul>

        <TableWrap className="hidden md:block">
          <Table caption="Transactions, sortable by date, description, category and amount">
            <thead>
              <tr>
                <SortableTh
                  columnKey="date"
                  activeKey={sortBy}
                  direction={sortOrder}
                  onSort={sortHandler}
                >
                  Date
                </SortableTh>
                <SortableTh
                  columnKey="description"
                  activeKey={sortBy}
                  direction={sortOrder}
                  onSort={sortHandler}
                >
                  Description
                </SortableTh>
                <SortableTh
                  columnKey="category"
                  activeKey={sortBy}
                  direction={sortOrder}
                  onSort={sortHandler}
                >
                  Category
                </SortableTh>
                <SortableTh
                  columnKey="amount"
                  activeKey={sortBy}
                  direction={sortOrder}
                  onSort={sortHandler}
                  align="right"
                >
                  Amount
                </SortableTh>
                <Th align="right">
                  <span className="sr-only">Actions</span>
                </Th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((transaction) => (
                <Tr key={transaction.id}>
                  <Td className="whitespace-nowrap text-ink-500">
                    <time dateTime={transaction.date} title={formatDate(transaction.date)}>
                      {formatDateRelative(transaction.date)}
                    </time>
                  </Td>
                  <Td>
                    <p className="font-medium text-ink-900">{transaction.description}</p>
                    {transaction.notes && (
                      <p className="mt-0.5 line-clamp-1 text-xs text-ink-500">{transaction.notes}</p>
                    )}
                  </Td>
                  <Td>
                    <span className="flex items-center gap-2">
                      <CategoryIcon
                        icon={transaction.category.icon}
                        name={transaction.category.name}
                        color={transaction.category.color}
                        size="sm"
                      />
                      <span className="text-ink-600">{transaction.category.name}</span>
                    </span>
                  </Td>
                  <Td align="right" className="whitespace-nowrap">
                    <Amount value={transaction.amount} type={transaction.type} />
                  </Td>
                  <Td align="right">
                    <div className="flex justify-end">{rowActions(transaction)}</div>
                  </Td>
                </Tr>
              ))}
            </tbody>
          </Table>
        </TableWrap>
      </div>

      <Modal
        isOpen={Boolean(editing)}
        onClose={() => setEditing(null)}
        title="Edit transaction"
        description={editing?.description}
      >
        {editing && (
          <TransactionForm
            transaction={editing}
            onSuccess={() => setEditing(null)}
            onCancel={() => setEditing(null)}
          />
        )}
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(pendingDelete)}
        onClose={() => setPendingDelete(null)}
        onConfirm={handleDelete}
        isLoading={deleteMutation.isPending}
        title="Delete transaction"
        confirmLabel="Delete transaction"
        message={
          <>
            <span className="font-medium text-ink-900">{pendingDelete?.description}</span> will be
            removed permanently and your totals will be recalculated.
          </>
        }
      />
    </>
  );
}

function ListSkeleton() {
  return (
    <div className="overflow-hidden rounded-lg border border-ink-200 bg-white shadow-xs">
      {Array.from({ length: 8 }).map((_, index) => (
        <div
          key={index}
          className="flex items-center gap-3 border-b border-ink-100 px-4 py-3 last:border-0"
        >
          <Skeleton className="h-8 w-8 rounded-md" />
          <div className="flex-1 space-y-1.5">
            <Skeleton className="h-3.5 w-48" />
            <Skeleton className="h-3 w-28" />
          </div>
          <Skeleton className="h-4 w-20" />
        </div>
      ))}
    </div>
  );
}
