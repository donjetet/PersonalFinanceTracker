'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { Topbar } from '@/components/layout/Topbar';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { PageSpinner } from '@/components/ui/Spinner';
import { useCategories, useCreateCategory, useUpdateCategory, useDeleteCategory } from '@/hooks/useCategories';
import type { Category } from '@/types';

const schema = z.object({
  name: z.string().min(1).max(50),
  icon: z.string().min(1),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
});
type FormData = z.infer<typeof schema>;

function CategoryForm({
  category,
  onSuccess,
}: {
  category?: Category;
  onSuccess: () => void;
}) {
  const createMutation = useCreateCategory();
  const updateMutation = useUpdateCategory();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: category ? { name: category.name, icon: category.icon, color: category.color } : { color: '#3b82f6' },
  });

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
    } catch {
      toast.error('Failed to save');
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {!category?.isSystem && (
        <Input label="Name" id="name" error={errors.name?.message} {...register('name')} />
      )}
      <Input label="Icon (emoji)" id="icon" placeholder="🍔" error={errors.icon?.message} {...register('icon')} />
      <div className="space-y-1">
        <label className="block text-sm font-medium text-gray-700">Color</label>
        <input type="color" {...register('color')} className="h-10 w-full cursor-pointer rounded-lg border border-gray-300" />
        {errors.color && <p className="text-xs text-red-600">{errors.color.message}</p>}
      </div>
      <Button type="submit" isLoading={isSubmitting} className="w-full">
        {category ? 'Update' : 'Create'}
      </Button>
    </form>
  );
}

export default function CategoriesPage() {
  const { data: categories, isLoading } = useCategories();
  const deleteMutation = useDeleteCategory();
  const [editCat, setEditCat] = useState<Category | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [deleteCatId, setDeleteCatId] = useState<string | null>(null);

  const handleDelete = async () => {
    if (!deleteCatId) return;
    try {
      await deleteMutation.mutateAsync(deleteCatId);
      toast.success('Category deleted');
      setDeleteCatId(null);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message ?? 'Failed to delete';
      toast.error(msg);
    }
  };

  return (
    <div>
      <Topbar
        title="Categories"
        actions={<Button onClick={() => setShowCreate(true)}>+ New Category</Button>}
      />
      <div className="p-4 sm:p-6">
        {isLoading ? (
          <PageSpinner />
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {categories?.map((cat) => (
              <div
                key={cat.id}
                className="flex items-center justify-between rounded-xl border border-gray-200 bg-white p-4"
              >
                <div className="flex items-center gap-3">
                  <span
                    className="flex h-10 w-10 items-center justify-center rounded-full text-xl"
                    style={{ backgroundColor: cat.color + '22' }}
                  >
                    {cat.icon}
                  </span>
                  <div>
                    <p className="font-medium text-gray-900">{cat.name}</p>
                    {cat.isSystem && <p className="text-xs text-gray-400">System</p>}
                  </div>
                </div>
                <div className="flex gap-1">
                  <button
                    onClick={() => setEditCat(cat)}
                    className="rounded p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
                  >
                    ✏️
                  </button>
                  {!cat.isSystem && (
                    <button
                      onClick={() => setDeleteCatId(cat.id)}
                      className="rounded p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-600"
                    >
                      🗑️
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Modal isOpen={showCreate} onClose={() => setShowCreate(false)} title="New Category" size="sm">
        <CategoryForm onSuccess={() => setShowCreate(false)} />
      </Modal>

      <Modal isOpen={!!editCat} onClose={() => setEditCat(null)} title="Edit Category" size="sm">
        {editCat && <CategoryForm category={editCat} onSuccess={() => setEditCat(null)} />}
      </Modal>

      <Modal isOpen={!!deleteCatId} onClose={() => setDeleteCatId(null)} title="Delete Category" size="sm">
        <p className="mb-4 text-gray-600">Delete this category? This cannot be undone.</p>
        <div className="flex gap-3">
          <Button variant="secondary" onClick={() => setDeleteCatId(null)} className="flex-1">Cancel</Button>
          <Button variant="danger" onClick={handleDelete} isLoading={deleteMutation.isPending} className="flex-1">Delete</Button>
        </div>
      </Modal>
    </div>
  );
}
