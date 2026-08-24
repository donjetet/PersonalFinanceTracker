'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowDownLeft, ArrowUpRight } from 'lucide-react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { z } from 'zod';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { Select } from '@/components/ui/Select';
import { useCategories } from '@/hooks/useCategories';
import { useCreateRecurringRule, useUpdateRecurringRule } from '@/hooks/useRecurring';
import { errorMessage, formatDateInput } from '@/lib/utils';
import { useCurrency } from '@/providers/CurrencyProvider';
import type { RecurringRule, TransactionType } from '@/types';

const schema = z
  .object({
    type: z.enum(['INCOME', 'EXPENSE']),
    amount: z.coerce.number().positive('Enter an amount greater than zero'),
    description: z.string().min(1, 'Add a short description').max(200),
    categoryId: z.string().min(1, 'Choose a category'),
    frequency: z.enum(['DAILY', 'WEEKLY', 'MONTHLY']),
    startDate: z.string().min(1, 'Pick a start date'),
    endDate: z.string().optional(),
  })
  .refine((data) => !data.endDate || data.endDate >= data.startDate, {
    message: 'The end date must be on or after the start date',
    path: ['endDate'],
  });

type FormData = z.infer<typeof schema>;

interface Props {
  rule?: RecurringRule;
  onSuccess: () => void;
  onCancel: () => void;
}

export function RecurringForm({ rule, onSuccess, onCancel }: Props) {
  const { data: categories } = useCategories();
  const { symbol } = useCurrency();
  const createMutation = useCreateRecurringRule();
  const updateMutation = useUpdateRecurringRule();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: rule
      ? {
          type: rule.type,
          amount: rule.amount,
          description: rule.description,
          categoryId: rule.categoryId,
          frequency: rule.frequency,
          startDate: formatDateInput(rule.startDate),
          endDate: rule.endDate ? formatDateInput(rule.endDate) : '',
        }
      : {
          type: 'EXPENSE',
          frequency: 'MONTHLY',
          startDate: formatDateInput(new Date()),
          endDate: '',
        },
  });

  const type = watch('type');
  const startDate = watch('startDate');

  const onSubmit = async (data: FormData) => {
    const payload = {
      ...data,
      startDate: new Date(`${data.startDate}T12:00:00`).toISOString(),
      endDate: data.endDate ? new Date(`${data.endDate}T12:00:00`).toISOString() : undefined,
    };

    try {
      if (rule) {
        await updateMutation.mutateAsync({ id: rule.id, ...payload });
        toast.success('Rule updated');
      } else {
        await createMutation.mutateAsync({ ...payload, isActive: true });
        toast.success('Rule created');
      }
      onSuccess();
    } catch (err) {
      toast.error(errorMessage(err, 'Could not save the rule'));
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
          label="Rule type"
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
          className="tabular"
          error={errors.amount?.message}
          {...register('amount')}
        />
        <Select
          label="Frequency"
          required
          options={[
            { value: 'DAILY', label: 'Every day' },
            { value: 'WEEKLY', label: 'Every week' },
            { value: 'MONTHLY', label: 'Every month' },
          ]}
          error={errors.frequency?.message}
          {...register('frequency')}
        />
      </div>

      <Input
        label="Description"
        type="text"
        placeholder={type === 'INCOME' ? 'Monthly salary' : 'Rent'}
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

      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="Starts"
          type="date"
          required
          error={errors.startDate?.message}
          {...register('startDate')}
        />
        <Input
          label="Ends"
          type="date"
          min={startDate || undefined}
          hint="Leave empty to repeat indefinitely."
          error={errors.endDate?.message}
          {...register('endDate')}
        />
      </div>

      <div className="flex justify-end gap-2 border-t border-ink-200 pt-4">
        <Button variant="secondary" onClick={onCancel} disabled={isSubmitting}>
          Cancel
        </Button>
        <Button type="submit" isLoading={isSubmitting}>
          {rule ? 'Save changes' : 'Create rule'}
        </Button>
      </div>
    </form>
  );
}
