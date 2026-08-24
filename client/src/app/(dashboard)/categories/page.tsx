'use client';

import { Lock, MoreHorizontal, Pencil, Plus, Search, Tags, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { CategoryForm } from '@/components/categories/CategoryForm';
import { CategoryIcon } from '@/components/common/CategoryIcon';
import { PageBody, PageHeader } from '@/components/layout/PageHeader';
import { Badge } from '@/components/ui/Badge';
import { Button, IconButton } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { DropdownItem, DropdownMenu } from '@/components/ui/DropdownMenu';
import { EmptyState } from '@/components/ui/EmptyState';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { Skeleton } from '@/components/ui/Skeleton';
import { useCategories, useDeleteCategory } from '@/hooks/useCategories';
import { errorMessage } from '@/lib/utils';
import type { Category } from '@/types';

type Scope = 'all' | 'default' | 'custom';

export default function CategoriesPage() {
  const { data: categories, isLoading } = useCategories();
  const deleteMutation = useDeleteCategory();

  const [search, setSearch] = useState('');
  const [scope, setScope] = useState<Scope>('all');
  const [isCreating, setIsCreating] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Category | null>(null);

  const visible = useMemo(() => {
    const query = search.trim().toLowerCase();
    return (categories ?? [])
      .filter((category) => {
        if (scope === 'default' && !category.isSystem) return false;
        if (scope === 'custom' && category.isSystem) return false;
        return !query || category.name.toLowerCase().includes(query);
      })
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [categories, scope, search]);

  const handleDelete = async () => {
    if (!pendingDelete) return;
    try {
      await deleteMutation.mutateAsync(pendingDelete.id);
      toast.success('Category deleted');
      setPendingDelete(null);
    } catch (err) {
      toast.error(errorMessage(err, 'Could not delete the category'));
    }
  };

  return (
    <>
      <PageHeader
        title="Categories"
        description="Group your transactions so reports stay meaningful"
        actions={
          <Button icon={Plus} onClick={() => setIsCreating(true)}>
            <span className="hidden sm:inline">New category</span>
            <span className="sm:hidden">New</span>
          </Button>
        }
      />

      <PageBody className="space-y-3 sm:space-y-4">
        <div className="flex flex-wrap items-center gap-2 rounded-lg border border-ink-200 bg-white p-2.5 shadow-xs">
          <Input
            aria-label="Search categories"
            placeholder="Search categories"
            icon={Search}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            containerClassName="min-w-48 flex-1 sm:max-w-xs"
          />
          <SegmentedControl
            label="Category type"
            value={scope}
            onChange={setScope}
            options={[
              { value: 'all', label: 'All' },
              { value: 'default', label: 'Default' },
              { value: 'custom', label: 'Custom' },
            ]}
          />
          <p className="tabular ml-auto text-sm text-ink-500">
            {visible.length} of {categories?.length ?? 0}
          </p>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, index) => (
              <Card key={index} className="flex items-center gap-3">
                <Skeleton className="h-10 w-10 rounded-md" />
                <Skeleton className="h-4 w-28" />
              </Card>
            ))}
          </div>
        ) : visible.length === 0 ? (
          <Card>
            <EmptyState
              icon={Tags}
              title={search ? 'No categories match' : 'No categories here'}
              description={
                search
                  ? 'Try a different search term.'
                  : 'Create a category to start grouping your transactions.'
              }
              action={
                search ? (
                  <Button variant="secondary" onClick={() => setSearch('')}>
                    Clear search
                  </Button>
                ) : (
                  <Button onClick={() => setIsCreating(true)}>New category</Button>
                )
              }
            />
          </Card>
        ) : (
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {visible.map((category) => (
              <li key={category.id}>
                <Card className="flex items-center gap-3">
                  <CategoryIcon
                    icon={category.icon}
                    name={category.name}
                    color={category.color}
                    size="lg"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-base font-medium text-ink-900">{category.name}</p>
                    {category.isSystem && (
                      <Badge tone="neutral" icon={Lock} className="mt-1">
                        Default
                      </Badge>
                    )}
                  </div>
                  <DropdownMenu
                    trigger={(triggerProps) => (
                      <IconButton
                        {...triggerProps}
                        label={`Actions for ${category.name}`}
                        icon={MoreHorizontal}
                        size="sm"
                      />
                    )}
                  >
                    <DropdownItem icon={Pencil} onClick={() => setEditing(category)}>
                      Edit
                    </DropdownItem>
                    <DropdownItem
                      icon={Trash2}
                      tone="danger"
                      disabled={category.isSystem}
                      onClick={() => setPendingDelete(category)}
                    >
                      Delete
                    </DropdownItem>
                  </DropdownMenu>
                </Card>
              </li>
            ))}
          </ul>
        )}
      </PageBody>

      <Modal
        isOpen={isCreating}
        onClose={() => setIsCreating(false)}
        title="New category"
        size="sm"
      >
        <CategoryForm onSuccess={() => setIsCreating(false)} onCancel={() => setIsCreating(false)} />
      </Modal>

      <Modal
        isOpen={Boolean(editing)}
        onClose={() => setEditing(null)}
        title="Edit category"
        size="sm"
      >
        {editing && (
          <CategoryForm
            category={editing}
            onSuccess={() => setEditing(null)}
            onCancel={() => setEditing(null)}
          />
        )}
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(pendingDelete)}
        onClose={() => setPendingDelete(null)}
        onConfirm={handleDelete}
        isLoading={deleteMutation.isPending}
        title="Delete category"
        confirmLabel="Delete category"
        message={
          <>
            <span className="font-medium text-ink-900">{pendingDelete?.name}</span> will be removed.
            Categories still used by transactions or budgets cannot be deleted.
          </>
        }
      />
    </>
  );
}
