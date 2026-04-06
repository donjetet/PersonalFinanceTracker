'use client';

import { useState } from 'react';
import { Topbar } from '@/components/layout/Topbar';
import { TransactionList } from '@/components/transactions/TransactionList';
import { TransactionFilters } from '@/components/transactions/TransactionFilters';
import { TransactionForm } from '@/components/transactions/TransactionForm';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { PageSpinner } from '@/components/ui/Spinner';
import { useTransactions } from '@/hooks/useTransactions';

const DEFAULT_FILTERS = {
  type: '',
  categoryId: '',
  startDate: '',
  endDate: '',
  search: '',
};

export default function TransactionsPage() {
  const [showCreate, setShowCreate] = useState(false);
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [page, setPage] = useState(1);

  const { data, isLoading } = useTransactions({
    ...filters,
    page,
    limit: 20,
  });

  const totalPages = data ? Math.ceil(data.total / 20) : 1;

  return (
    <div>
      <Topbar
        title="Transactions"
        actions={
          <Button onClick={() => setShowCreate(true)}>+ Add Transaction</Button>
        }
      />
      <div className="p-4 sm:p-6 space-y-4">
        <TransactionFilters
          filters={filters}
          onChange={(f) => { setFilters(f); setPage(1); }}
          onReset={() => { setFilters(DEFAULT_FILTERS); setPage(1); }}
        />

        {isLoading ? (
          <PageSpinner />
        ) : (
          <>
            <TransactionList transactions={data?.items ?? []} />
            {totalPages > 1 && (
              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-500">
                  Showing {((page - 1) * 20) + 1}–{Math.min(page * 20, data?.total ?? 0)} of {data?.total} transactions
                </p>
                <div className="flex gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={page === 1}
                    onClick={() => setPage((p) => p - 1)}
                  >
                    Previous
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={page === totalPages}
                    onClick={() => setPage((p) => p + 1)}
                  >
                    Next
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      <Modal isOpen={showCreate} onClose={() => setShowCreate(false)} title="Add Transaction">
        <TransactionForm onSuccess={() => setShowCreate(false)} />
      </Modal>
    </div>
  );
}
