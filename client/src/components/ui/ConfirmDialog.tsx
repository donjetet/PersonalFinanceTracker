'use client';

import { AlertTriangle } from 'lucide-react';
import { Button } from './Button';
import { Modal } from './Modal';

interface ConfirmDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  /** Say exactly what will be removed, and whether it can be undone. */
  message: React.ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  isLoading?: boolean;
  tone?: 'danger' | 'primary';
}

/**
 * Replaces `window.confirm` so destructive actions get a consistent,
 * keyboard-accessible confirmation with a visible pending state.
 */
export function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel = 'Delete',
  cancelLabel = 'Cancel',
  isLoading,
  tone = 'danger',
}: ConfirmDialogProps) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      size="sm"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={isLoading}>
            {cancelLabel}
          </Button>
          <Button variant={tone} onClick={onConfirm} isLoading={isLoading}>
            {confirmLabel}
          </Button>
        </>
      }
    >
      <div className="flex gap-3">
        {tone === 'danger' && (
          <span
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-negative-50 text-negative-600"
            aria-hidden="true"
          >
            <AlertTriangle className="h-4.5 w-4.5" />
          </span>
        )}
        <div className="text-base text-ink-600">{message}</div>
      </div>
    </Modal>
  );
}
