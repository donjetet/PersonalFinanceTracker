'use client';

import { ChevronsUpDown, LogOut, Settings } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import {
  DropdownItem,
  DropdownMenu,
  DropdownSeparator,
} from '@/components/ui/DropdownMenu';
import { cn } from '@/lib/utils';
import { useAuth } from '@/providers/AuthProvider';
import { useCurrency } from '@/providers/CurrencyProvider';
import { PreferencesModal } from './PreferencesModal';

function initials(name?: string): string {
  if (!name) return '?';
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

/**
 * Account block at the foot of the sidebar. Preferences and sign-out live
 * behind one control instead of taking up permanent space.
 */
export function AccountMenu({ className }: { className?: string }) {
  const { user, logout } = useAuth();
  const { currency } = useCurrency();
  const [showPreferences, setShowPreferences] = useState(false);

  const handleLogout = async () => {
    try {
      await logout();
    } catch {
      toast.error('Could not sign out');
    }
  };

  return (
    <>
      <DropdownMenu
        side="top"
        align="start"
        matchTriggerWidth
        trigger={(triggerProps) => (
          <button
            type="button"
            {...triggerProps}
            className={cn(
              'flex w-full items-center gap-2.5 rounded-md p-2 text-left transition-colors hover:bg-ink-100',
              className,
            )}
          >
            <span
              aria-hidden="true"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-ink-200 text-xs font-semibold text-ink-700"
            >
              {initials(user?.name)}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-medium text-ink-900">{user?.name}</span>
              <span className="block truncate text-xs text-ink-500">{user?.email}</span>
            </span>
            <ChevronsUpDown className="h-4 w-4 shrink-0 text-ink-400" aria-hidden="true" />
          </button>
        )}
      >
        <DropdownItem icon={Settings} onClick={() => setShowPreferences(true)}>
          Preferences
          <span className="ml-auto text-xs text-ink-400">{currency}</span>
        </DropdownItem>
        <DropdownSeparator />
        <DropdownItem icon={LogOut} tone="danger" onClick={handleLogout}>
          Sign out
        </DropdownItem>
      </DropdownMenu>

      <PreferencesModal isOpen={showPreferences} onClose={() => setShowPreferences(false)} />
    </>
  );
}
