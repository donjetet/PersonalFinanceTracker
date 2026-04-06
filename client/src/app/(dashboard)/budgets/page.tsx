'use client';

import { useState } from 'react';
import toast from 'react-hot-toast';
import { Topbar } from '@/components/layout/Topbar';
import { BudgetProgressBar } from '@/components/budgets/BudgetProgressBar';
import { BudgetForm } from '@/components/budgets/BudgetForm';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { PageSpinner } from '@/components/ui/Spinner';
import { useBudgets, useDeleteBudget } from '@/hooks/useBudgets';
import { getCurrentMonthYear, getMonthName } from '@/lib/utils';
import type { Budget } from '@/types';

export default function BudgetsPage() {
  const { month, year } = getCurrentMonthYear();
  const [selMonth, setSelMonth] = useState(month);
  const [selYear, setSelYear] = useState(year);
  const { data: budgets, isLoading } = useBudgets(selMonth, selYear);
  const deleteMutation = useDeleteBudget();
  const [showCreate, setShowCreate] = useState(false);
  const [editBudget, setEditBudget] = useState<Budget | null>(null);

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this budget?')) return;
    try {
      await deleteMutation.mutateAsync(id);
      toast.success('Budget removed');
    } catch {
      toast.error('Failed to delete');
    }
  };

  const months = Array.from({ length: 12 }, (_, i) => i + 1);
  const years = [year - 1, year, year + 1];

  return (
    <div>
      <Topbar
        title="Budgets"
        actions={<Button onClick={() => setShowCreate(true)}>+ Set Budget</Button>}
      />
      <div className="p-4 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-gray-200 bg-white p-4">
          <span className="text-sm text-gray-600 font-medium">Period:</span>
          <select
            value={selMonth}
            onChange={(e) => setSelMonth(Number(e.target.value))}
            className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm"
          >
            {months.map((m) => (
              <option key={m} value={m}>
                {new Date(2000, m - 1, 1).toLocaleString('default', { month: 'long' })}
              </option>
            ))}
          </select>
          <select
            value={selYear}
            onChange={(e) => setSelYear(Number(e.target.value))}
            className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm"
          >
            {years.map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
          <span className="text-sm text-gray-500">{getMonthName(selMonth, selYear)}</span>
        </div>

        {isLoading ? (
          <PageSpinner />
        ) : budgets?.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-gray-200 py-16 text-gray-400">
            <span className="text-4xl mb-3">🎯</span>
            <p className="text-sm">No budgets set for this period</p>
            <Button variant="secondary" className="mt-4" onClick={() => setShowCreate(true)}>
              Set your first budget
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {budgets?.map((budget) => (
              <BudgetProgressBar
                key={budget.id}
                budget={budget}
                onEdit={() => setEditBudget(budget)}
                onDelete={() => handleDelete(budget.id)}
              />
            ))}
          </div>
        )}
      </div>

      <Modal isOpen={showCreate} onClose={() => setShowCreate(false)} title="Set Budget" size="sm">
        <BudgetForm
          defaultMonth={selMonth}
          defaultYear={selYear}
          onSuccess={() => setShowCreate(false)}
        />
      </Modal>

      <Modal isOpen={!!editBudget} onClose={() => setEditBudget(null)} title="Update Budget" size="sm">
        {editBudget && (
          <BudgetForm
            budget={editBudget}
            defaultMonth={editBudget.month}
            defaultYear={editBudget.year}
            onSuccess={() => setEditBudget(null)}
          />
        )}
      </Modal>
    </div>
  );
}
