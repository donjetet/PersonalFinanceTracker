'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { useCategories } from '@/hooks/useCategories';
import { useCreateBudget, useUpdateBudget } from '@/hooks/useBudgets';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { useCurrency } from '@/providers/CurrencyProvider';
import type { Budget } from '@/types';

const schema = z.object({
  categoryId: z.string().min(1, 'Category required'),
  amount: z.coerce.number().positive('Amount must be positive'),
  month: z.coerce.number().min(1).max(12),
  year: z.coerce.number().min(2000).max(2100),
});

type FormData = z.infer<typeof schema>;

interface Props {
  budget?: Budget;
  defaultMonth: number;
  defaultYear: number;
  onSuccess: () => void;
}

export function BudgetForm({ budget, defaultMonth, defaultYear, onSuccess }: Props) {
  const { data: categories } = useCategories();
  const createMutation = useCreateBudget();
  const updateMutation = useUpdateBudget();

  const { currency } = useCurrency();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: budget
      ? { categoryId: budget.categoryId, amount: budget.amount, month: budget.month, year: budget.year }
      : { month: defaultMonth, year: defaultYear },
  });

  const onSubmit = async (data: FormData) => {
    try {
      if (budget) {
        await updateMutation.mutateAsync({ id: budget.id, amount: data.amount });
        toast.success('Budget updated');
      } else {
        await createMutation.mutateAsync(data);
        toast.success('Budget set');
      }
      onSuccess();
    } catch {
      toast.error('Something went wrong');
    }
  };

  const months = Array.from({ length: 12 }, (_, i) => ({
    value: String(i + 1),
    label: new Date(2000, i, 1).toLocaleString('default', { month: 'long' }),
  }));

  const years = Array.from({ length: 5 }, (_, i) => {
    const y = new Date().getFullYear() - 1 + i;
    return { value: String(y), label: String(y) };
  });

  const categoryOptions = [
    { value: '', label: 'Select category...' },
    ...(categories?.map((c) => ({ value: c.id, label: `${c.icon} ${c.name}` })) ?? []),
  ];

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {!budget && (
        <Select
          label="Category"
          id="categoryId"
          options={categoryOptions}
          error={errors.categoryId?.message}
          {...register('categoryId')}
        />
      )}
      <Input
        label={`Budget Amount (${currency})`}
        type="number"
        step="0.01"
        id="amount"
        placeholder="0.00"
        error={errors.amount?.message}
        {...register('amount')}
      />
      {!budget && (
        <div className="flex gap-3">
          <Select label="Month" id="month" options={months} {...register('month')} />
          <Select label="Year" id="year" options={years} {...register('year')} />
        </div>
      )}
      <Button type="submit" isLoading={isSubmitting} className="w-full">
        {budget ? 'Update Budget' : 'Set Budget'}
      </Button>
    </form>
  );
}
