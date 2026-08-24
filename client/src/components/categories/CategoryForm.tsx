'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { z } from 'zod';
import { CategoryIcon } from '@/components/common/CategoryIcon';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useCreateCategory, useUpdateCategory } from '@/hooks/useCategories';
import { normalizeIconKey } from '@/lib/categoryIcons';
import { errorMessage } from '@/lib/utils';
import type { Category } from '@/types';
import { ColorPicker } from './ColorPicker';
import { IconPicker } from './IconPicker';

const schema = z.object({
  name: z.string().min(1, 'Give the category a name').max(50),
  icon: z.string().min(1, 'Pick an icon'),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Pick a colour'),
});

type FormData = z.infer<typeof schema>;

interface Props {
  category?: Category;
  onSuccess: () => void;
  onCancel: () => void;
}

export function CategoryForm({ category, onSuccess, onCancel }: Props) {
  const createMutation = useCreateCategory();
  const updateMutation = useUpdateCategory();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: category?.name ?? '',
      // Existing categories may still hold a legacy emoji; map it to a key.
      icon: normalizeIconKey(category?.icon, category?.name),
      color: category?.color ?? '#3f6dc9',
    },
  });

  const name = watch('name');
  const icon = watch('icon');
  const color = watch('color');

  const onSubmit = async (data: FormData) => {
    try {
      if (category) {
        await updateMutation.mutateAsync({ id: category.id, ...data });
        toast.success('Category updated');
      } else {
        await createMutation.mutateAsync(data);
        toast.success('Category created');
      }
      onSuccess();
    } catch (err) {
      toast.error(errorMessage(err, 'Could not save the category'));
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      {/* Live preview: exactly how the category will appear in lists. */}
      <div className="flex items-center gap-3 rounded-md border border-ink-200 bg-ink-50 p-3">
        <CategoryIcon icon={icon} name={name || 'Category'} color={color} size="lg" />
        <div className="min-w-0">
          <p className="truncate text-base font-medium text-ink-900">{name || 'Category name'}</p>
          <p className="text-xs text-ink-500">Preview</p>
        </div>
      </div>

      <Input
        label="Name"
        required
        disabled={category?.isSystem}
        hint={category?.isSystem ? 'Default categories keep their name.' : undefined}
        error={errors.name?.message}
        {...register('name')}
      />

      <IconPicker
        value={icon}
        color={color}
        error={errors.icon?.message}
        onChange={(key) => setValue('icon', key, { shouldValidate: true })}
      />

      <ColorPicker
        value={color}
        error={errors.color?.message}
        onChange={(value) => setValue('color', value, { shouldValidate: true })}
      />

      <div className="flex justify-end gap-2 border-t border-ink-200 pt-4">
        <Button variant="secondary" onClick={onCancel} disabled={isSubmitting}>
          Cancel
        </Button>
        <Button type="submit" isLoading={isSubmitting}>
          {category ? 'Save changes' : 'Create category'}
        </Button>
      </div>
    </form>
  );
}
