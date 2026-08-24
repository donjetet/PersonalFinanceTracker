'use client';

import {
  CheckCircle2,
  MoreHorizontal,
  PauseCircle,
  Pencil,
  Play,
  Plus,
  Repeat,
  Trash2,
} from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { Amount } from '@/components/common/Amount';
import { CategoryIcon } from '@/components/common/CategoryIcon';
import { PageBody, PageHeader } from '@/components/layout/PageHeader';
import { RecurringForm } from '@/components/recurring/RecurringForm';
import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { Button, IconButton } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { DropdownItem, DropdownMenu } from '@/components/ui/DropdownMenu';
import { EmptyState } from '@/components/ui/EmptyState';
import { Modal } from '@/components/ui/Modal';
import { Skeleton } from '@/components/ui/Skeleton';
import { Table, TableWrap, Td, Th, Tr } from '@/components/ui/Table';
import {
  useDeleteRecurringRule,
  useRecurringRules,
  useUpdateRecurringRule,
} from '@/hooks/useRecurring';
import { FREQUENCY_LABELS, nextRunDate } from '@/lib/recurring';
import { errorMessage, formatDate } from '@/lib/utils';
import type { RecurringRule } from '@/types';

export default function RecurringPage() {
  const { data: rules, isLoading } = useRecurringRules();
  const updateMutation = useUpdateRecurringRule();
  const deleteMutation = useDeleteRecurringRule();

  const [isCreating, setIsCreating] = useState(false);
  const [editing, setEditing] = useState<RecurringRule | null>(null);
  const [pendingDelete, setPendingDelete] = useState<RecurringRule | null>(null);

  const toggleActive = async (rule: RecurringRule) => {
    try {
      await updateMutation.mutateAsync({ id: rule.id, isActive: !rule.isActive });
      toast.success(rule.isActive ? 'Rule paused' : 'Rule resumed');
    } catch (err) {
      toast.error(errorMessage(err, 'Could not update the rule'));
    }
  };

  const handleDelete = async () => {
    if (!pendingDelete) return;
    try {
      await deleteMutation.mutateAsync(pendingDelete.id);
      toast.success('Rule deleted');
      setPendingDelete(null);
    } catch (err) {
      toast.error(errorMessage(err, 'Could not delete the rule'));
    }
  };

  const activeCount = (rules ?? []).filter((rule) => rule.isActive).length;

  const statusBadge = (rule: RecurringRule) =>
    rule.isActive ? (
      <Badge tone="positive" icon={CheckCircle2}>
        Active
      </Badge>
    ) : (
      <Badge tone="neutral" icon={PauseCircle}>
        Paused
      </Badge>
    );

  const nextRunLabel = (rule: RecurringRule) => {
    if (!rule.isActive) return 'Paused';
    const next = nextRunDate(rule);
    return next ? formatDate(next) : 'Finished';
  };

  const rowActions = (rule: RecurringRule) => (
    <DropdownMenu
      trigger={(triggerProps) => (
        <IconButton
          {...triggerProps}
          label={`Actions for ${rule.description}`}
          icon={MoreHorizontal}
          size="sm"
        />
      )}
    >
      <DropdownItem icon={Pencil} onClick={() => setEditing(rule)}>
        Edit
      </DropdownItem>
      <DropdownItem
        icon={rule.isActive ? PauseCircle : Play}
        onClick={() => toggleActive(rule)}
      >
        {rule.isActive ? 'Pause' : 'Resume'}
      </DropdownItem>
      <DropdownItem icon={Trash2} tone="danger" onClick={() => setPendingDelete(rule)}>
        Delete
      </DropdownItem>
    </DropdownMenu>
  );

  return (
    <>
      <PageHeader
        title="Recurring"
        description="Rules that create transactions automatically"
        actions={
          <Button icon={Plus} onClick={() => setIsCreating(true)}>
            <span className="hidden sm:inline">New rule</span>
            <span className="sm:hidden">New</span>
          </Button>
        }
      />

      <PageBody className="space-y-3 sm:space-y-4">
        {isLoading ? (
          <Card flush>
            {Array.from({ length: 5 }).map((_, index) => (
              <div
                key={index}
                className="flex items-center gap-3 border-b border-ink-100 px-4 py-3 last:border-0"
              >
                <Skeleton className="h-8 w-8 rounded-md" />
                <div className="flex-1 space-y-1.5">
                  <Skeleton className="h-3.5 w-44" />
                  <Skeleton className="h-3 w-28" />
                </div>
                <Skeleton className="h-4 w-20" />
              </div>
            ))}
          </Card>
        ) : (rules ?? []).length === 0 ? (
          <Card>
            <EmptyState
              icon={Repeat}
              title="No recurring rules"
              description="Set up rent, salary or a subscription once and it will be recorded for you on schedule."
              action={<Button onClick={() => setIsCreating(true)}>Create your first rule</Button>}
            />
          </Card>
        ) : (
          <>
            <Alert tone="info">
              {activeCount} active {activeCount === 1 ? 'rule' : 'rules'} will add transactions
              automatically. Paused rules keep their settings but create nothing.
            </Alert>

            {/* Phone: cards, because seven columns cannot fit a small screen. */}
            <ul className="divide-y divide-ink-100 overflow-hidden rounded-lg border border-ink-200 bg-white shadow-xs lg:hidden">
              {rules?.map((rule) => (
                <li key={rule.id} className="px-4 py-3">
                  <div className="flex items-start gap-3">
                    <CategoryIcon
                      icon={rule.category.icon}
                      name={rule.category.name}
                      color={rule.category.color}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-base font-medium text-ink-900">
                        {rule.description}
                      </p>
                      <p className="truncate text-xs text-ink-500">
                        {rule.category.name}
                        <span aria-hidden="true"> &middot; </span>
                        {FREQUENCY_LABELS[rule.frequency]}
                      </p>
                    </div>
                    <div className="flex items-center gap-1">
                      <Amount value={rule.amount} type={rule.type} />
                      {rowActions(rule)}
                    </div>
                  </div>
                  <div className="mt-2 flex items-center gap-2 pl-11">
                    {statusBadge(rule)}
                    <span className="text-xs text-ink-500">Next: {nextRunLabel(rule)}</span>
                  </div>
                </li>
              ))}
            </ul>

            <TableWrap className="hidden lg:block">
              <Table caption="Recurring rules">
                <thead>
                  <tr>
                    <Th>Description</Th>
                    <Th>Category</Th>
                    <Th>Frequency</Th>
                    <Th align="right">Amount</Th>
                    <Th>Next run</Th>
                    <Th>Status</Th>
                    <Th align="right">
                      <span className="sr-only">Actions</span>
                    </Th>
                  </tr>
                </thead>
                <tbody>
                  {rules?.map((rule) => (
                    <Tr key={rule.id} className={rule.isActive ? undefined : 'bg-ink-50/40'}>
                      <Td className="font-medium text-ink-900">{rule.description}</Td>
                      <Td>
                        <span className="flex items-center gap-2">
                          <CategoryIcon
                            icon={rule.category.icon}
                            name={rule.category.name}
                            color={rule.category.color}
                            size="sm"
                          />
                          <span className="text-ink-600">{rule.category.name}</span>
                        </span>
                      </Td>
                      <Td className="text-ink-600">{FREQUENCY_LABELS[rule.frequency]}</Td>
                      <Td align="right" className="whitespace-nowrap">
                        <Amount value={rule.amount} type={rule.type} />
                      </Td>
                      <Td className="whitespace-nowrap text-ink-500">{nextRunLabel(rule)}</Td>
                      <Td>{statusBadge(rule)}</Td>
                      <Td align="right">
                        <div className="flex justify-end">{rowActions(rule)}</div>
                      </Td>
                    </Tr>
                  ))}
                </tbody>
              </Table>
            </TableWrap>
          </>
        )}
      </PageBody>

      <Modal
        isOpen={isCreating}
        onClose={() => setIsCreating(false)}
        title="New recurring rule"
        description="Transactions will be created on this schedule."
      >
        <RecurringForm
          onSuccess={() => setIsCreating(false)}
          onCancel={() => setIsCreating(false)}
        />
      </Modal>

      <Modal
        isOpen={Boolean(editing)}
        onClose={() => setEditing(null)}
        title="Edit recurring rule"
        description={editing?.description}
      >
        {editing && (
          <RecurringForm
            rule={editing}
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
        title="Delete recurring rule"
        confirmLabel="Delete rule"
        message={
          <>
            <span className="font-medium text-ink-900">{pendingDelete?.description}</span> will stop
            creating transactions. Transactions it already created are kept.
          </>
        }
      />
    </>
  );
}
