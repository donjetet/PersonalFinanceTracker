'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { NAV_GROUPS, isActivePath } from './navItems';

/**
 * The navigation list itself. Shared by the desktop rail and the mobile drawer
 * so both stay in sync.
 */
export function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <nav aria-label="Main" className="flex-1 overflow-y-auto px-3 py-3">
      {NAV_GROUPS.map((group, index) => (
        <div key={group.title ?? 'primary'} className={cn(index > 0 && 'mt-5')}>
          {group.title && (
            <p className="px-2 pb-1.5 text-2xs font-semibold uppercase text-ink-400">
              {group.title}
            </p>
          )}
          <ul className="space-y-0.5">
            {group.items.map((item) => {
              const isActive = isActivePath(pathname, item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={onNavigate}
                    aria-current={isActive ? 'page' : undefined}
                    className={cn(
                      'group relative flex items-center gap-2.5 rounded-md px-2 py-2 text-base font-medium transition-colors',
                      isActive
                        ? 'bg-ink-100 text-ink-900'
                        : 'text-ink-600 hover:bg-ink-50 hover:text-ink-900',
                    )}
                  >
                    {/* Active marker: a shape as well as a colour change. */}
                    <span
                      aria-hidden="true"
                      className={cn(
                        'absolute left-0 top-1/2 h-5 w-0.5 -translate-y-1/2 rounded-full bg-accent-600 transition-opacity',
                        isActive ? 'opacity-100' : 'opacity-0',
                      )}
                    />
                    <item.icon
                      className={cn(
                        'h-4.5 w-4.5 shrink-0 transition-colors',
                        isActive ? 'text-accent-600' : 'text-ink-400 group-hover:text-ink-600',
                      )}
                      aria-hidden="true"
                    />
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}
