'use client';

import { cn } from '@/lib/utils';
import { ArrowDown, ArrowUp, ChevronsUpDown } from 'lucide-react';

/** Scroll container + surface for a data table. */
export function TableWrap({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'scrollbar-thin overflow-x-auto rounded-lg border border-ink-200 bg-white shadow-xs',
        className,
      )}
    >
      {children}
    </div>
  );
}

export function Table({
  children,
  className,
  caption,
}: {
  children: React.ReactNode;
  className?: string;
  /** Visually hidden summary of the table for screen readers. */
  caption?: string;
}) {
  return (
    <table className={cn('w-full border-collapse text-base', className)}>
      {caption && <caption className="sr-only">{caption}</caption>}
      {children}
    </table>
  );
}

export function Th({
  children,
  align = 'left',
  className,
  scope = 'col',
  ...props
}: React.ThHTMLAttributes<HTMLTableCellElement> & { align?: 'left' | 'right' | 'center' }) {
  return (
    <th
      scope={scope}
      className={cn(
        'whitespace-nowrap border-b border-ink-200 bg-ink-50/70 px-3 py-2 text-2xs font-semibold uppercase text-ink-500 first:pl-4 last:pr-4',
        align === 'right' && 'text-right',
        align === 'center' && 'text-center',
        align === 'left' && 'text-left',
        className,
      )}
      {...props}
    >
      {children}
    </th>
  );
}

export type SortDirection = 'asc' | 'desc';

interface SortableThProps {
  children: React.ReactNode;
  /** Column key this header sorts by. */
  columnKey: string;
  activeKey: string;
  direction: SortDirection;
  onSort: (key: string) => void;
  align?: 'left' | 'right';
  className?: string;
}

/** Column header that toggles sorting, with the state exposed to assistive tech. */
export function SortableTh({
  children,
  columnKey,
  activeKey,
  direction,
  onSort,
  align = 'left',
  className,
}: SortableThProps) {
  const isActive = activeKey === columnKey;
  const Icon = !isActive ? ChevronsUpDown : direction === 'asc' ? ArrowUp : ArrowDown;

  return (
    <Th
      align={align}
      aria-sort={isActive ? (direction === 'asc' ? 'ascending' : 'descending') : 'none'}
      className={cn('p-0 first:pl-0 last:pr-0', className)}
    >
      <button
        type="button"
        onClick={() => onSort(columnKey)}
        className={cn(
          'flex w-full items-center gap-1 px-3 py-2 text-2xs font-semibold uppercase transition-colors hover:text-ink-800',
          align === 'right' ? 'justify-end' : 'justify-start',
          isActive ? 'text-ink-800' : 'text-ink-500',
        )}
      >
        {align === 'right' && (
          <Icon className={cn('h-3 w-3', isActive ? 'opacity-100' : 'opacity-50')} aria-hidden="true" />
        )}
        {children}
        {align === 'left' && (
          <Icon className={cn('h-3 w-3', isActive ? 'opacity-100' : 'opacity-50')} aria-hidden="true" />
        )}
      </button>
    </Th>
  );
}

export function Td({
  children,
  align = 'left',
  className,
  ...props
}: React.TdHTMLAttributes<HTMLTableCellElement> & { align?: 'left' | 'right' | 'center' }) {
  return (
    <td
      className={cn(
        'px-3 py-2.5 align-middle first:pl-4 last:pr-4',
        align === 'right' && 'text-right',
        align === 'center' && 'text-center',
        className,
      )}
      {...props}
    >
      {children}
    </td>
  );
}

export function Tr({
  children,
  className,
  ...props
}: React.HTMLAttributes<HTMLTableRowElement>) {
  return (
    <tr
      className={cn('border-b border-ink-100 transition-colors last:border-0 hover:bg-ink-50/70', className)}
      {...props}
    >
      {children}
    </tr>
  );
}
