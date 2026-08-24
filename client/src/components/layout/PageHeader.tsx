'use client';

import { Menu } from 'lucide-react';
import { IconButton } from '@/components/ui/Button';
import { cn } from '@/lib/utils';
import { useSidebar } from './SidebarContext';

interface PageHeaderProps {
  title: string;
  description?: string;
  /** Primary page actions, right aligned. */
  actions?: React.ReactNode;
  /** Secondary row under the title — period pickers, tabs. */
  children?: React.ReactNode;
}

/**
 * One header per page: the mobile menu trigger, the page title as the document
 * h1, and the page's primary action. Sticky so the action stays reachable while
 * scrolling long lists.
 */
export function PageHeader({ title, description, actions, children }: PageHeaderProps) {
  const { toggle } = useSidebar();

  return (
    <header className="sticky top-0 z-30 border-b border-ink-200 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/80">
      <div className="flex min-h-14 items-center gap-2 px-3 py-2 sm:px-6">
        <IconButton
          label="Open navigation"
          icon={Menu}
          onClick={toggle}
          className="lg:hidden"
        />
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-lg font-semibold tracking-tight">{title}</h1>
          {description && (
            <p className="hidden truncate text-sm text-ink-500 sm:block">{description}</p>
          )}
        </div>
        {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
      </div>
      {children && <div className="px-3 pb-3 sm:px-6">{children}</div>}
    </header>
  );
}

/** Consistent page padding and max width for every route. */
export function PageBody({
  children,
  className,
  width = 'default',
}: {
  children: React.ReactNode;
  className?: string;
  width?: 'default' | 'narrow';
}) {
  return (
    <div
      className={cn(
        'mx-auto w-full px-3 py-4 sm:px-6 sm:py-6',
        width === 'narrow' ? 'max-w-3xl' : 'max-w-7xl',
        className,
      )}
    >
      {children}
    </div>
  );
}
