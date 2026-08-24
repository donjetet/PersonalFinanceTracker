'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { z } from 'zod';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { useCategories } from '@/hooks/useCategories';
import { useCreateBudget, useUpdateBudget } from '@/hooks/useBudgets';
import { errorMessage, getMonthName } from '@/lib/utils';
import { useCurrency } from '@/providers/CurrencyProvider';
import type { Budget } from '@/types';

const schema = z.object({
  categoryId: z.string().min(1, 'Choose a category'),
  amount: z.coerce.number().positive('Enter a limit greater than zero'),
});

type FormData = z.infer<typeof schema>;

interface Props {
  budget?: Budget;
  month: number;
  year: number;
  /** Categories already budgeted this period, so they can't be added twice. */
  usedCategoryIds?: string[];
  onSuccess: () => void;
  onCancel: () => void;
}

export function BudgetForm({
  budget,
  month,
  year,
  usedCategoryIds = [],
  onSuccess,
  onCancel,
}: Props) {
  const { data: categories } = useCategories();
  const { symbol } = useCurrency();
  const createMutation = useCreateBudget();
  const updateMutation = useUpdateBudget();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      categoryId: budget?.categoryId ?? '',
      amount: budget?.amount ?? undefined,
    },
  });

  const onSubmit = async (data: FormData) => {
    try {
      if (budget) {
        await updateMutation.mutateAsync({ id: budget.id, amount: data.amount });
        toast.success('Budget updated');
      } else {
        await createMutation.mutateAsync({ ...data, month, year });
        toast.success('Budget set');
      }
      onSuccess();
    } catch (err) {
      toast.error(errorMessage(err, 'Could not save the budget'));
    }
  };

  const categoryOptions = [
    { value: '', label: 'Choose a category' },
    ...(categories ?? []).map((category) => ({
      value: category.id,
      label: usedCategoryIds.includes(category.id)
        ? `${category.name} (already budgeted)`
        : category.name,
      disabled: usedCategoryIds.includes(category.id),
    })),
  ];

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      {budget ? (
        <div className="rounded-md border border-ink-200 bg-ink-50 px-3 py-2 text-sm text-ink-600">
          <span className="font-medium text-ink-900">{budget.category.name}</span>
          <span aria-hidden="true"> &middot; </span>
          {getMonthName(budget.month, budget.year)}
        </div>
      ) : (
        <Select
          label="Category"
          required
          options={categoryOptions}
          error={errors.categoryId?.message}
          {...register('categoryId')}
        />
      )}

      <Input
        label="Monthly limit"
        type="number"
        step="0.01"
        min="0"
        inputMode="decimal"
        placeholder="0.00"
        prefix={symbol}
        required
        className="tabular"
        hint={budget ? undefined : `Applies to ${getMonthName(month, year)}.`}
        error={errors.amount?.message}
        {...register('amount')}
      />

      <div className="flex justify-end gap-2 border-t border-ink-200 pt-4">
        <Button variant="secondary" onClick={onCancel} disabled={isSubmitting}>
          Cancel
        </Button>
        <Button type="submit" isLoading={isSubmitting}>
          {budget ? 'Save limit' : 'Set budget'}
        </Button>
      </div>
    </form>
  );
}
