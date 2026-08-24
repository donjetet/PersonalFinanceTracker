'use client';

import { X } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { IconButton } from '@/components/ui/Button';
import { AccountMenu } from './AccountMenu';
import { Logo } from './Logo';
import { SidebarNav } from './SidebarNav';
import { useSidebar } from './SidebarContext';

/** Permanent rail, shown from `lg` up. */
export function Sidebar() {
  return (
    <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-ink-200 bg-white lg:flex">
      <div className="flex h-14 items-center px-4">
        <Link href="/dashboard" className="rounded-md">
          <Logo />
        </Link>
      </div>
      <SidebarNav />
      <div className="border-t border-ink-200 p-2">
        <AccountMenu />
      </div>
    </aside>
  );
}

/** Off-canvas navigation for tablet and phone. */
export function SidebarDrawer() {
  const { isOpen, close } = useSidebar();
  const pathname = usePathname();
  const panelRef = useRef<HTMLDivElement>(null);

  // Navigating away should always dismiss the drawer.
  useEffect(() => {
    close();
  }, [pathname, close]);

  useEffect(() => {
    if (!isOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close();
    };
    document.addEventListener('keydown', onKeyDown);

    const { overflow } = document.body.style;
    document.body.style.overflow = 'hidden';
    panelRef.current?.focus();

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = overflow;
    };
  }, [isOpen, close]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      <div className="absolute inset-0 animate-fade-in bg-ink-900/40" onClick={close} aria-hidden="true" />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Navigation"
        tabIndex={-1}
        className="relative flex h-full w-[17rem] max-w-[85vw] animate-slide-in-left flex-col bg-white shadow-lg"
      >
        <div className="flex h-14 items-center justify-between px-4">
          <Logo />
          <IconButton label="Close navigation" icon={X} size="sm" onClick={close} className="-mr-1" />
        </div>
        <SidebarNav onNavigate={close} />
        <div className="border-t border-ink-200 p-2">
          <AccountMenu />
        </div>
      </div>
    </div>
  );
}
