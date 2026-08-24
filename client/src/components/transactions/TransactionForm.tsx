'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowDownLeft, ArrowUpRight } from 'lucide-react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { z } from 'zod';
import { Button } from '@/components/ui/Button';
import { Input, Textarea } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { useCategories } from '@/hooks/useCategories';
import { useCreateTransaction, useUpdateTransaction } from '@/hooks/useTransactions';
import { errorMessage, formatDateInput } from '@/lib/utils';
import { useCurrency } from '@/providers/CurrencyProvider';
import type { Transaction, TransactionType } from '@/types';

const schema = z.object({
  type: z.enum(['INCOME', 'EXPENSE']),
  amount: z.coerce.number().positive('Enter an amount greater than zero'),
  description: z.string().min(1, 'Add a short description').max(200),
  notes: z.string().max(500).optional(),
  date: z.string().min(1, 'Pick a date'),
  categoryId: z.string().min(1, 'Choose a category'),
});

type FormData = z.infer<typeof schema>;

interface Props {
  transaction?: Transaction;
  onSuccess: () => void;
  onCancel: () => void;
}

export function TransactionForm({ transaction, onSuccess, onCancel }: Props) {
  const { data: categories } = useCategories();
  const { symbol } = useCurrency();
  const createMutation = useCreateTransaction();
  const updateMutation = useUpdateTransaction();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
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
          notes: '',
        },
  });

  const type = watch('type');

  const onSubmit = async (data: FormData) => {
    try {
      const payload = {
        ...data,
        notes: data.notes?.trim() ? data.notes.trim() : undefined,
        date: new Date(`${data.date}T12:00:00`).toISOString(),
      };
      if (transaction) {
        await updateMutation.mutateAsync({ id: transaction.id, ...payload });
        toast.success('Transaction updated');
      } else {
        await createMutation.mutateAsync(payload);
        toast.success('Transaction added');
      }
      onSuccess();
    } catch (err) {
      toast.error(errorMessage(err, 'Could not save the transaction'));
    }
  };

  const categoryOptions = [
    { value: '', label: 'Choose a category' },
    ...(categories ?? []).map((category) => ({ value: category.id, label: category.name })),
  ];

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <div className="space-y-1.5">
        {/* A radiogroup carries its own accessible name, so no <label> here. */}
        <span className="block text-sm font-medium text-ink-700">Type</span>
        <SegmentedControl<TransactionType>
          label="Transaction type"
          fullWidth
          value={type}
          onChange={(value) => setValue('type', value, { shouldValidate: true })}
          options={[
            { value: 'EXPENSE', label: 'Expense', icon: ArrowUpRight },
            { value: 'INCOME', label: 'Income', icon: ArrowDownLeft },
          ]}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="Amount"
          type="number"
          step="0.01"
          min="0"
          inputMode="decimal"
          placeholder="0.00"
          prefix={symbol}
          required
          error={errors.amount?.message}
          className="tabular"
          {...register('amount')}
        />
        <Input label="Date" type="date" required error={errors.date?.message} {...register('date')} />
      </div>

      <Input
        label="Description"
        type="text"
        placeholder={type === 'INCOME' ? 'Monthly salary' : 'Weekly groceries'}
        required
        error={errors.description?.message}
        {...register('description')}
      />

      <Select
        label="Category"
        required
        options={categoryOptions}
        error={errors.categoryId?.message}
        {...register('categoryId')}
      />

      <Textarea
        label="Notes"
        hint="Optional. Searchable along with the description."
        rows={2}
        error={errors.notes?.message}
        {...register('notes')}
      />

      <div className="flex justify-end gap-2 border-t border-ink-200 pt-4">
        <Button variant="secondary" onClick={onCancel} disabled={isSubmitting}>
          Cancel
        </Button>
        <Button type="submit" isLoading={isSubmitting}>
          {transaction ? 'Save changes' : 'Add transaction'}
        </Button>
      </div>
    </form>
  );
}
