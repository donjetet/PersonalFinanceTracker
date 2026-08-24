'use client';

import { cn } from '@/lib/utils';
import type { LucideIcon } from 'lucide-react';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

interface TriggerProps {
  ref: React.Ref<HTMLButtonElement>;
  onClick: () => void;
  'aria-expanded': boolean;
  'aria-haspopup': 'menu';
}

interface DropdownMenuProps {
  /** Render prop for the control that opens the menu. */
  trigger: (props: TriggerProps) => React.ReactNode;
  children: React.ReactNode;
  align?: 'start' | 'end';
  side?: 'top' | 'bottom';
  /** Makes the panel at least as wide as its trigger (account menu). */
  matchTriggerWidth?: boolean;
  className?: string;
}

interface Position {
  top: number;
  left: number;
  minWidth?: number;
}

const GAP = 4;
const PANEL_WIDTH = 176;

/**
 * Small popover menu with outside-click, Escape and arrow-key handling.
 *
 * The panel is portalled and fixed-positioned rather than absolutely placed
 * inside the trigger: these menus sit in table rows whose wrapper scrolls
 * horizontally, and an in-flow panel would be clipped by that scroll container.
 */
export function DropdownMenu({
  trigger,
  children,
  align = 'end',
  side = 'bottom',
  matchTriggerWidth,
  className,
}: DropdownMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [position, setPosition] = useState<Position | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const place = useCallback(() => {
    const trig = triggerRef.current;
    if (!trig) return;

    const rect = trig.getBoundingClientRect();
    const height = menuRef.current?.offsetHeight ?? 0;
    const width = Math.max(menuRef.current?.offsetWidth ?? PANEL_WIDTH, PANEL_WIDTH);

    // Flip to the other side when the preferred one would overflow the viewport.
    const wantsAbove = side === 'top';
    const fitsBelow = rect.bottom + GAP + height <= window.innerHeight;
    const fitsAbove = rect.top - GAP - height >= 0;
    const above = wantsAbove ? fitsAbove || !fitsBelow : !fitsBelow && fitsAbove;

    const left = align === 'end' ? rect.right - width : rect.left;

    setPosition({
      top: above ? rect.top - GAP - height : rect.bottom + GAP,
      left: Math.max(8, Math.min(left, window.innerWidth - width - 8)),
      minWidth: matchTriggerWidth ? rect.width : undefined,
    });
  }, [align, side, matchTriggerWidth]);

  // Measure once the panel exists, before the browser paints it.
  useLayoutEffect(() => {
    if (isOpen) place();
  }, [isOpen, place]);

  useEffect(() => {
    if (!isOpen) return;

    const close = () => setIsOpen(false);

    const onPointerDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (menuRef.current?.contains(target) || triggerRef.current?.contains(target)) return;
      close();
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        close();
        triggerRef.current?.focus();
        return;
      }
      if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;

      const items = Array.from(
        menuRef.current?.querySelectorAll<HTMLElement>('[role=menuitem]:not([disabled])') ?? [],
      );
      if (items.length === 0) return;

      event.preventDefault();
      const current = items.indexOf(document.activeElement as HTMLElement);
      const next =
        event.key === 'ArrowDown'
          ? (current + 1) % items.length
          : (current - 1 + items.length) % items.length;
      items[next]?.focus();
    };

    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    // `true` so scrolling an inner container repositions the panel too.
    window.addEventListener('scroll', place, true);
    window.addEventListener('resize', place);

    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('scroll', place, true);
      window.removeEventListener('resize', place);
    };
  }, [isOpen, place]);

  return (
    <>
      {trigger({
        ref: triggerRef,
        onClick: () => setIsOpen((open) => !open),
        'aria-expanded': isOpen,
        'aria-haspopup': 'menu',
      })}
      {isOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={menuRef}
            role="menu"
            onClick={() => setIsOpen(false)}
            style={{
              top: position?.top ?? 0,
              left: position?.left ?? 0,
              minWidth: position?.minWidth,
              visibility: position ? 'visible' : 'hidden',
            }}
            className={cn(
              'fixed z-[60] min-w-44 animate-scale-in rounded-md border border-ink-200 bg-white p-1 shadow-md',
              className,
            )}
          >
            {children}
          </div>,
          document.body,
        )}
    </>
  );
}

interface DropdownItemProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  icon?: LucideIcon;
  tone?: 'default' | 'danger';
}

export function DropdownItem({
  icon: Icon,
  tone = 'default',
  className,
  children,
  ...props
}: DropdownItemProps) {
  return (
    <button
      type="button"
      role="menuitem"
      className={cn(
        'flex w-full items-center gap-2 rounded px-2 py-1.5 text-left text-sm transition-colors disabled:pointer-events-none disabled:opacity-50',
        tone === 'danger'
          ? 'text-negative-600 hover:bg-negative-50'
          : 'text-ink-700 hover:bg-ink-100 hover:text-ink-900',
        className,
      )}
      {...props}
    >
      {Icon && <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />}
      {children}
    </button>
  );
}

export function DropdownSeparator() {
  return <div role="separator" className="my-1 h-px bg-ink-200" />;
}
