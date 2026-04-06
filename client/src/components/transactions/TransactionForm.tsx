'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { useCategories } from '@/hooks/useCategories';
import { useCreateTransaction, useUpdateTransaction } from '@/hooks/useTransactions';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import type { Transaction } from '@/types';
import { formatDateInput } from '@/lib/utils';

const schema = z.object({
  type: z.enum(['INCOME', 'EXPENSE']),
  amount: z.coerce.number().positive('Amount must be positive'),
  description: z.string().min(1, 'Description required'),
  notes: z.string().optional(),
  date: z.string().min(1, 'Date required'),
  categoryId: z.string().min(1, 'Category required'),
});

type FormData = z.infer<typeof schema>;

interface Props {
  transaction?: Transaction;
  onSuccess: () => void;
}

export function TransactionForm({ transaction, onSuccess }: Props) {
  const { data: categories } = useCategories();
  const createMutation = useCreateTransaction();
  const updateMutation = useUpdateTransaction();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: transaction
      ? {
          type: transaction.type,
          amount: transaction.amount,
          description: transaction.description,
          notes: transaction.notes ?? '',
          date: formatDateInput(transaction.date),
          categoryId: transaction.categoryId,
        }
      : {
          type: 'EXPENSE',
          date: formatDateInput(new Date()),
        },
  });

  const onSubmit = async (data: FormData) => {
    try {
      const payload = { ...data, date: new Date(data.date).toISOString() };
      if (transaction) {
        await updateMutation.mutateAsync({ id: transaction.id, ...payload });
        toast.success('Transaction updated');
      } else {
        await createMutation.mutateAsync(payload);
        toast.success('Transaction added');
      }
      onSuccess();
    } catch {
      toast.error('Something went wrong');
    }
  };

  const categoryOptions = [
    { value: '', label: 'Select category...' },
    ...(categories?.map((c) => ({ value: c.id, label: `${c.icon} ${c.name}` })) ?? []),
  ];

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Select
        label="Type"
        id="type"
        options={[
          { value: 'EXPENSE', label: 'Expense' },
          { value: 'INCOME', label: 'Income' },
        ]}
        error={errors.type?.message}
        {...register('type')}
      />
      <Input
        label="Amount"
        type="number"
        step="0.01"
        id="amount"
        placeholder="0.00"
        error={errors.amount?.message}
        {...register('amount')}
      />
      <Input
        label="Description"
        type="text"
        id="description"
        placeholder="Coffee, rent, salary..."
        error={errors.description?.message}
        {...register('description')}
      />
      <Select
        label="Category"
        id="categoryId"
        options={categoryOptions}
        error={errors.categoryId?.message}
        {...register('categoryId')}
      />
      <Input
        label="Date"
        type="date"
        id="date"
        error={errors.date?.message}
        {...register('date')}
      />
      <Input
        label="Notes (optional)"
        type="text"
        id="notes"
        placeholder="Any additional notes..."
        {...register('notes')}
      />
      <div className="flex gap-3 pt-2">
        <Button type="submit" isLoading={isSubmitting} className="flex-1">
          {transaction ? 'Update' : 'Add Transaction'}
        </Button>
      </div>
    </form>
  );
}
