'use client';

import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Select } from '@/components/ui/Select';
import { errorMessage } from '@/lib/utils';
import { useAuth } from '@/providers/AuthProvider';
import { SUPPORTED_CURRENCIES } from '@/providers/CurrencyProvider';

interface PreferencesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

/**
 * Account preferences. Currency used to sit loose in the sidebar and the budget
 * alert setting had no UI at all — both belong here.
 */
export function PreferencesModal({ isOpen, onClose }: PreferencesModalProps) {
  const { user, updateProfile } = useAuth();
  const [name, setName] = useState(user?.name ?? '');
  const [currency, setCurrency] = useState(user?.currency ?? 'USD');
  const [emailAlerts, setEmailAlerts] = useState(user?.emailAlerts ?? true);
  const [isSaving, setIsSaving] = useState(false);

  // Re-seed the form each time it opens so a cancelled edit is discarded.
  useEffect(() => {
    if (!isOpen || !user) return;
    setName(user.name);
    setCurrency(user.currency);
    setEmailAlerts(user.emailAlerts);
  }, [isOpen, user]);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await updateProfile({ name: name.trim(), currency, emailAlerts });
      toast.success('Preferences saved');
      onClose();
    } catch (err) {
      toast.error(errorMessage(err, 'Could not save preferences'));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Preferences"
      description={user?.email}
      size="sm"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={isSaving}>
            Cancel
          </Button>
          <Button onClick={handleSave} isLoading={isSaving} disabled={name.trim().length < 2}>
            Save changes
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <Input
          label="Display name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          error={name.trim().length > 0 && name.trim().length < 2 ? 'Use at least 2 characters' : undefined}
        />

        <Select
          label="Currency"
          hint="Applies to every amount across the app."
          value={currency}
          onChange={(event) => setCurrency(event.target.value)}
          options={SUPPORTED_CURRENCIES.map((item) => ({
            value: item.code,
            label: `${item.code} - ${item.label}`,
          }))}
        />

        <div className="flex items-start justify-between gap-4 rounded-md border border-ink-200 bg-ink-50 p-3">
          <label htmlFor="email-alerts" className="text-sm">
            <span className="font-medium text-ink-800">Budget alert emails</span>
            <span className="mt-0.5 block text-ink-500">
              Get an email when a category passes 80% of its budget.
            </span>
          </label>
          <input
            id="email-alerts"
            type="checkbox"
            checked={emailAlerts}
            onChange={(event) => setEmailAlerts(event.target.checked)}
            className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer rounded border-ink-300 text-accent-600 focus:ring-accent-500"
          />
        </div>
      </div>
    </Modal>
  );
}
