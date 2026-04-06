'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { useCategories } from '@/hooks/useCategories';
import { useCreateRecurringRule } from '@/hooks/useRecurring';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { formatDateInput } from '@/lib/utils';

const schema = z.object({
  type: z.enum(['INCOME', 'EXPENSE']),
  amount: z.coerce.number().positive(),
  description: z.string().min(1),
  categoryId: z.string().min(1, 'Category required'),
  frequency: z.enum(['DAILY', 'WEEKLY', 'MONTHLY']),
  startDate: z.string().min(1),
  endDate: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

interface Props {
  onSuccess: () => void;
}

export function RecurringForm({ onSuccess }: Props) {
  const { data: categories } = useCategories();
  const createMutation = useCreateRecurringRule();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      type: 'EXPENSE',
      frequency: 'MONTHLY',
      startDate: formatDateInput(new Date()),
    },
  });

  const onSubmit = async (data: FormData) => {
    try {
      await createMutation.mutateAsync({
        ...data,
        startDate: new Date(data.startDate).toISOString(),
        endDate: data.endDate ? new Date(data.endDate).toISOString() : undefined,
        isActive: true,
      });
      toast.success('Recurring rule created');
      onSuccess();
    } catch {
      toast.error('Failed to create rule');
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
        {...register('type')}
      />
      <Input
        label="Amount"
        type="number"
        step="0.01"
        id="amount"
        error={errors.amount?.message}
        {...register('amount')}
      />
      <Input
        label="Description"
        type="text"
        id="description"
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
      <Select
        label="Frequency"
        id="frequency"
        options={[
          { value: 'DAILY', label: 'Daily' },
          { value: 'WEEKLY', label: 'Weekly' },
          { value: 'MONTHLY', label: 'Monthly' },
        ]}
        {...register('frequency')}
      />
      <Input label="Start Date" type="date" id="startDate" {...register('startDate')} />
      <Input label="End Date (optional)" type="date" id="endDate" {...register('endDate')} />
      <Button type="submit" isLoading={isSubmitting} className="w-full">
        Create Rule
      </Button>
    </form>
  );
}
