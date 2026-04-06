'use client';

import { useState } from 'react';
import toast from 'react-hot-toast';
import { Topbar } from '@/components/layout/Topbar';
import { RecurringForm } from '@/components/recurring/RecurringForm';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { PageSpinner } from '@/components/ui/Spinner';
import { useRecurringRules, useUpdateRecurringRule, useDeleteRecurringRule } from '@/hooks/useRecurring';
import { formatDate } from '@/lib/utils';
import { useCurrency } from '@/providers/CurrencyProvider';

export default function RecurringPage() {
  const { data: rules, isLoading } = useRecurringRules();
  const updateMutation = useUpdateRecurringRule();
  const deleteMutation = useDeleteRecurringRule();
  const { formatCurrency } = useCurrency();
  const [showCreate, setShowCreate] = useState(false);

  const toggleActive = async (id: string, isActive: boolean) => {
    try {
      await updateMutation.mutateAsync({ id, isActive: !isActive });
      toast.success(isActive ? 'Rule paused' : 'Rule activated');
    } catch {
      toast.error('Failed to update');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this recurring rule?')) return;
    try {
      await deleteMutation.mutateAsync(id);
      toast.success('Rule deleted');
    } catch {
      toast.error('Failed to delete');
    }
  };

  return (
    <div>
      <Topbar
        title="Recurring Transactions"
        actions={<Button onClick={() => setShowCreate(true)}>+ New Rule</Button>}
      />
      <div className="p-4 sm:p-6">
        {isLoading ? (
          <PageSpinner />
        ) : rules?.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-gray-200 py-16 text-gray-400">
            <span className="text-4xl mb-3">🔄</span>
            <p className="text-sm">No recurring rules yet</p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
            <table className="w-full min-w-[700px] text-sm">
              <thead className="bg-gray-50 text-gray-600">
                <tr>
                  <th className="px-4 py-3 text-left font-medium">Description</th>
                  <th className="px-4 py-3 text-left font-medium">Category</th>
                  <th className="px-4 py-3 text-left font-medium">Frequency</th>
                  <th className="px-4 py-3 text-right font-medium">Amount</th>
                  <th className="px-4 py-3 text-left font-medium">Start</th>
                  <th className="px-4 py-3 text-left font-medium">Status</th>
                  <th className="px-4 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {rules?.map((rule) => (
                  <tr key={rule.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium text-gray-900">{rule.description}</td>
                    <td className="px-4 py-3">
                      {rule.category.icon} {rule.category.name}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant="info">{rule.frequency}</Badge>
                    </td>
                    <td className={`px-4 py-3 text-right font-semibold ${rule.type === 'INCOME' ? 'text-green-600' : 'text-red-600'}`}>
                      {rule.type === 'INCOME' ? '+' : '-'}{formatCurrency(rule.amount)}
                    </td>
                    <td className="px-4 py-3 text-gray-500">{formatDate(rule.startDate)}</td>
                    <td className="px-4 py-3">
                      <Badge variant={rule.isActive ? 'success' : 'warning'}>
                        {rule.isActive ? 'Active' : 'Paused'}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => toggleActive(rule.id, rule.isActive)}
                      >
                        {rule.isActive ? 'Pause' : 'Resume'}
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-red-600 hover:bg-red-50"
                        onClick={() => handleDelete(rule.id)}
                      >
                        Delete
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal isOpen={showCreate} onClose={() => setShowCreate(false)} title="New Recurring Rule">
        <RecurringForm onSuccess={() => setShowCreate(false)} />
      </Modal>
    </div>
  );
}
