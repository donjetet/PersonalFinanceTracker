'use client';

import { Plus, Upload } from 'lucide-react';
import { useMemo, useState } from 'react';
import { PageBody, PageHeader } from '@/components/layout/PageHeader';
import {
  TransactionFilters,
  type TransactionFilterValues,
} from '@/components/transactions/TransactionFilters';
import { TransactionForm } from '@/components/transactions/TransactionForm';
import { TransactionList } from '@/components/transactions/TransactionList';
import { Button, LinkButton } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Pagination } from '@/components/ui/Pagination';
import type { SortDirection } from '@/components/ui/Table';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { useTransactions } from '@/hooks/useTransactions';
import type { TransactionSortField } from '@/types';

const EMPTY_FILTERS: TransactionFilterValues = {
  type: '',
  categoryId: '',
  startDate: '',
  endDate: '',
  search: '',
};

/** Columns that read most naturally newest/largest first. */
const DESC_FIRST: TransactionSortField[] = ['date', 'amount'];

/**
 * Seeds the filters from the URL, so links like `/transactions?type=EXPENSE`
 * from the dashboard land pre-filtered.
 */
function initialFilters(): TransactionFilterValues {
  if (typeof window === 'undefined') return EMPTY_FILTERS;
  const params = new URLSearchParams(window.location.search);
  const type = params.get('type');
  return {
    ...EMPTY_FILTERS,
    type: type === 'INCOME' || type === 'EXPENSE' ? type : '',
    categoryId: params.get('categoryId') ?? '',
  };
}

export default function TransactionsPage() {
  const [filters, setFilters] = useState<TransactionFilterValues>(initialFilters);
  const [sortBy, setSortBy] = useState<TransactionSortField>('date');
  const [sortOrder, setSortOrder] = useState<SortDirection>('desc');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [isAdding, setIsAdding] = useState(false);

  // Typing shouldn't fire a request per keystroke.
  const debouncedSearch = useDebouncedValue(filters.search, 350);

  const { data, isLoading, isFetching } = useTransactions({
    ...filters,
    search: debouncedSearch,
    sortBy,
    sortOrder,
    page,
    limit: pageSize,
  });

  const isFiltered = useMemo(
    () => Object.values(filters).some(Boolean),
    [filters],
  );

  const handleFilterChange = (next: TransactionFilterValues) => {
    setFilters(next);
    setPage(1);
  };

  const handleReset = () => {
    setFilters(EMPTY_FILTERS);
    setPage(1);
  };

  const handleSort = (field: TransactionSortField) => {
    if (field === sortBy) {
      setSortOrder((order) => (order === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(field);
      setSortOrder(DESC_FIRST.includes(field) ? 'desc' : 'asc');
    }
    setPage(1);
  };

  const total = data?.total ?? 0;

  return (
    <>
      <PageHeader
        title="Transactions"
        description="Search, filter and edit everything you have recorded"
        actions={
          <>
            <LinkButton href="/import" icon={Upload} className="hidden sm:inline-flex">
              Import
            </LinkButton>
            <Button icon={Plus} onClick={() => setIsAdding(true)}>
              <span className="hidden sm:inline">Add transaction</span>
              <span className="sm:hidden">Add</span>
            </Button>
          </>
        }
      />

      <PageBody className="space-y-3 sm:space-y-4">
        <TransactionFilters
          filters={filters}
          onChange={handleFilterChange}
          onReset={handleReset}
        />

        <TransactionList
          transactions={data?.items ?? []}
          isLoading={isLoading}
          isRefreshing={isFetching && !isLoading}
          sortBy={sortBy}
          sortOrder={sortOrder}
          onSort={handleSort}
          isFiltered={isFiltered}
          onClearFilters={handleReset}
          onAdd={() => setIsAdding(true)}
        />

        {total > 0 && (
          <Pagination
            page={page}
            pageSize={pageSize}
            total={total}
            itemLabel="transactions"
            onPageChange={setPage}
            onPageSizeChange={(size) => {
              setPageSize(size);
              setPage(1);
            }}
          />
        )}
      </PageBody>

      <Modal
        isOpen={isAdding}
        onClose={() => setIsAdding(false)}
        title="Add transaction"
        description="Record income or an expense."
      >
        <TransactionForm onSuccess={() => setIsAdding(false)} onCancel={() => setIsAdding(false)} />
      </Modal>
    </>
  );
}
