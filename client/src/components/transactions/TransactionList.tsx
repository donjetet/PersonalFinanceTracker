'use client';

import { useState } from 'react';
import toast from 'react-hot-toast';
import { useDeleteTransaction } from '@/hooks/useTransactions';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { TransactionForm } from './TransactionForm';
import { formatDate } from '@/lib/utils';
import { useCurrency } from '@/providers/CurrencyProvider';
import type { Transaction } from '@/types';

interface Props {
  transactions: Transaction[];
}

export function TransactionList({ transactions }: Props) {
  const [editTx, setEditTx] = useState<Transaction | null>(null);
  const [deleteTxId, setDeleteTxId] = useState<string | null>(null);
  const deleteMutation = useDeleteTransaction();
  const { formatCurrency } = useCurrency();

  if (transactions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-gray-200 py-16 text-gray-400">
        <span className="text-4xl mb-3">💸</span>
        <p className="text-sm">No transactions found</p>
      </div>
    );
  }

  const handleDelete = async () => {
    if (!deleteTxId) return;
    try {
      await deleteMutation.mutateAsync(deleteTxId);
      toast.success('Transaction deleted');
      setDeleteTxId(null);
    } catch {
      toast.error('Failed to delete');
    }
  };

  return (
    <>
      <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
        <table className="w-full min-w-[640px] text-sm">
          <thead className="bg-gray-50 text-gray-600">
            <tr>
              <th className="px-4 py-3 text-left font-medium">Date</th>
              <th className="px-4 py-3 text-left font-medium">Description</th>
              <th className="px-4 py-3 text-left font-medium">Category</th>
              <th className="px-4 py-3 text-left font-medium">Type</th>
              <th className="px-4 py-3 text-right font-medium">Amount</th>
              <th className="px-4 py-3 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {transactions.map((tx) => (
              <tr key={tx.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 text-gray-500">{formatDate(tx.date)}</td>
                <td className="px-4 py-3 font-medium text-gray-900">{tx.description}</td>
                <td className="px-4 py-3">
                  <span className="flex items-center gap-1.5">
                    <span
                      className="flex h-6 w-6 items-center justify-center rounded-full text-xs"
                      style={{ backgroundColor: tx.category.color + '22' }}
                    >
                      {tx.category.icon}
                    </span>
                    <span className="text-gray-600">{tx.category.name}</span>
                  </span>
                </td>
                <td className="px-4 py-3">
                  <Badge variant={tx.type === 'INCOME' ? 'income' : 'expense'}>
                    {tx.type}
                  </Badge>
                </td>
                <td
                  className={`px-4 py-3 text-right font-semibold ${
                    tx.type === 'INCOME' ? 'text-green-600' : 'text-red-600'
                  }`}
                >
                  {tx.type === 'INCOME' ? '+' : '-'}{formatCurrency(tx.amount)}
                </td>
                <td className="px-4 py-3 text-right">
                  <Button variant="ghost" size="sm" onClick={() => setEditTx(tx)}>
                    Edit
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-red-600 hover:bg-red-50"
                    onClick={() => setDeleteTxId(tx.id)}
                  >
                    Delete
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal
        isOpen={!!editTx}
        onClose={() => setEditTx(null)}
        title="Edit Transaction"
      >
        {editTx && <TransactionForm transaction={editTx} onSuccess={() => setEditTx(null)} />}
      </Modal>

      <Modal
        isOpen={!!deleteTxId}
        onClose={() => setDeleteTxId(null)}
        title="Delete Transaction"
        size="sm"
      >
        <p className="mb-4 text-gray-600">Are you sure you want to delete this transaction?</p>
        <div className="flex gap-3">
          <Button variant="secondary" onClick={() => setDeleteTxId(null)} className="flex-1">
            Cancel
          </Button>
          <Button
            variant="danger"
            onClick={handleDelete}
            isLoading={deleteMutation.isPending}
            className="flex-1"
          >
            Delete
          </Button>
        </div>
      </Modal>
    </>
  );
}
