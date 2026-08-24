'use client';

import { Plus, Target } from 'lucide-react';
import { useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { BudgetCard } from '@/components/budgets/BudgetCard';
import { BudgetForm } from '@/components/budgets/BudgetForm';
import { Balance } from '@/components/common/Amount';
import { MonthNav } from '@/components/common/MonthNav';
import { PageBody, PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { EmptyState } from '@/components/ui/EmptyState';
import { Modal } from '@/components/ui/Modal';
import { Progress } from '@/components/ui/Progress';
import { Skeleton } from '@/components/ui/Skeleton';
import { useBudgets, useDeleteBudget } from '@/hooks/useBudgets';
import { errorMessage, formatPercent, getCurrentMonthYear, getMonthName } from '@/lib/utils';
import { useCurrency } from '@/providers/CurrencyProvider';
import type { Budget } from '@/types';

export default function BudgetsPage() {
  const [period, setPeriod] = useState(getCurrentMonthYear);
  const { month, year } = period;

  const { data: budgets, isLoading } = useBudgets(month, year);
  const deleteMutation = useDeleteBudget();
  const { formatCurrency } = useCurrency();

  const [isCreating, setIsCreating] = useState(false);
  const [editing, setEditing] = useState<Budget | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Budget | null>(null);

  const totals = useMemo(() => {
    const list = budgets ?? [];
    const limit = list.reduce((sum, budget) => sum + budget.amount, 0);
    const spent = list.reduce((sum, budget) => sum + budget.spent, 0);
    return {
      limit,
      spent,
      remaining: limit - spent,
      percentage: limit > 0 ? (spent / limit) * 100 : 0,
      overCount: list.filter((budget) => budget.spent > budget.amount).length,
    };
  }, [budgets]);

  const sorted = useMemo(
    () =>
      [...(budgets ?? [])].sort(
        (a, b) =>
          (b.amount > 0 ? b.spent / b.amount : 0) - (a.amount > 0 ? a.spent / a.amount : 0),
      ),
    [budgets],
  );

  const handleDelete = async () => {
    if (!pendingDelete) return;
    try {
      await deleteMutation.mutateAsync(pendingDelete.id);
      toast.success('Budget removed');
      setPendingDelete(null);
    } catch (err) {
      toast.error(errorMessage(err, 'Could not remove the budget'));
    }
  };

  return (
    <>
      <PageHeader
        title="Budgets"
        description="Set a monthly limit per category and track what is left"
        actions={
          <Button icon={Plus} onClick={() => setIsCreating(true)}>
            <span className="hidden sm:inline">Set budget</span>
            <span className="sm:hidden">Set</span>
          </Button>
        }
      >
        <MonthNav month={month} year={year} onChange={setPeriod} />
      </PageHeader>

      <PageBody className="space-y-3 sm:space-y-4">
        {isLoading ? (
          <>
            <Card className="space-y-3">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-2 w-full" />
            </Card>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 4 }).map((_, index) => (
                <Card key={index} className="space-y-3">
                  <Skeleton className="h-8 w-40" />
                  <Skeleton className="h-2 w-full" />
                  <Skeleton className="h-3 w-28" />
                </Card>
              ))}
            </div>
          </>
        ) : sorted.length === 0 ? (
          <Card>
            <EmptyState
              icon={Target}
              title={`No budgets for ${getMonthName(month, year)}`}
              description="Set a limit on the categories you want to keep an eye on. You will get an email when one passes 80%."
              action={<Button onClick={() => setIsCreating(true)}>Set your first budget</Button>}
            />
          </Card>
        ) : (
          <>
            {/* Period roll-up, so the page opens with the whole picture. */}
            <Card>
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-ink-500">Total budgeted</p>
                  <p className="mt-1">
                    <Balance value={totals.limit} size="xl" />
                  </p>
                </div>
                <dl className="flex flex-wrap gap-x-8 gap-y-2">
                  <div>
                    <dt className="text-xs text-ink-500">Spent</dt>
                    <dd className="tabular text-base font-semibold text-ink-900">
                      {formatCurrency(totals.spent)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-ink-500">
                      {totals.remaining < 0 ? 'Over limit' : 'Remaining'}
                    </dt>
                    <dd
                      className={
                        totals.remaining < 0
                          ? 'tabular text-base font-semibold text-negative-600'
                          : 'tabular text-base font-semibold text-positive-600'
                      }
                    >
                      {formatCurrency(Math.abs(totals.remaining))}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-ink-500">Used</dt>
                    <dd className="tabular text-base font-semibold text-ink-900">
                      {formatPercent(totals.percentage)}
                    </dd>
                  </div>
                </dl>
              </div>
              <Progress
                className="mt-3"
                value={totals.percentage}
                tone={
                  totals.percentage >= 100
                    ? 'negative'
                    : totals.percentage >= 80
                      ? 'caution'
                      : 'positive'
                }
                label="Total budget used"
                valueText={`${formatCurrency(totals.spent)} of ${formatCurrency(totals.limit)} used`}
              />
              {totals.overCount > 0 && (
                <p className="mt-2 text-sm text-negative-600">
                  {totals.overCount} of {sorted.length} categories are over their limit.
                </p>
              )}
            </Card>

            <ul className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
              {sorted.map((budget) => (
                <li key={budget.id}>
                  <BudgetCard
                    budget={budget}
                    onEdit={() => setEditing(budget)}
                    onDelete={() => setPendingDelete(budget)}
                  />
                </li>
              ))}
            </ul>
          </>
        )}
      </PageBody>

      <Modal
        isOpen={isCreating}
        onClose={() => setIsCreating(false)}
        title="Set budget"
        description={getMonthName(month, year)}
        size="sm"
      >
        <BudgetForm
          month={month}
          year={year}
          usedCategoryIds={(budgets ?? []).map((budget) => budget.categoryId)}
          onSuccess={() => setIsCreating(false)}
          onCancel={() => setIsCreating(false)}
        />
      </Modal>

      <Modal
        isOpen={Boolean(editing)}
        onClose={() => setEditing(null)}
        title="Edit budget"
        size="sm"
      >
        {editing && (
          <BudgetForm
            budget={editing}
            month={editing.month}
            year={editing.year}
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
        title="Remove budget"
        confirmLabel="Remove budget"
        message={
          <>
            The limit on{' '}
            <span className="font-medium text-ink-900">{pendingDelete?.category.name}</span> for{' '}
            {pendingDelete && getMonthName(pendingDelete.month, pendingDelete.year)} will be removed.
            Your transactions are not affected.
          </>
        }
      />
    </>
  );
}
