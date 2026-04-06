'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import toast from 'react-hot-toast';
import { cn } from '@/lib/utils';
import { useAuth } from '@/providers/AuthProvider';
import { useCurrency, SUPPORTED_CURRENCIES } from '@/providers/CurrencyProvider';
import { Button } from '@/components/ui/Button';
import { useSidebar } from './SidebarContext';

const navItems = [
  { href: '/dashboard', icon: '📊', label: 'Dashboard' },
  { href: '/transactions', icon: '💳', label: 'Transactions' },
  { href: '/categories', icon: '🏷️', label: 'Categories' },
  { href: '/budgets', icon: '🎯', label: 'Budgets' },
  { href: '/recurring', icon: '🔄', label: 'Recurring' },
  { href: '/import', icon: '📥', label: 'Import CSV' },
];

export function Sidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const { currency, setCurrency } = useCurrency();
  const { isOpen, close } = useSidebar();

  const handleCurrencyChange = async (code: string) => {
    try {
      await setCurrency(code);
      toast.success(`Currency changed to ${code}`);
    } catch {
      toast.error('Failed to save currency');
    }
  };

  return (
    <aside
      className={cn(
        'fixed inset-y-0 left-0 z-50 flex h-full w-64 flex-col border-r border-gray-200 bg-white transition-transform duration-300 ease-in-out',
        'lg:static lg:z-auto lg:translate-x-0',
        isOpen ? 'translate-x-0' : '-translate-x-full',
      )}
    >
      <div className="flex items-center gap-2 px-6 py-5 border-b border-gray-200">
        <span className="text-2xl">💰</span>
        <span className="text-lg font-bold text-gray-900">FinanceTracker</span>
        <button
          className="ml-auto rounded-lg p-2 text-gray-500 hover:bg-gray-100 lg:hidden"
          onClick={close}
          aria-label="Close menu"
        >
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-4 py-4">
        <ul className="space-y-1">
          {navItems.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                onClick={close}
                className={cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                  pathname === item.href || pathname.startsWith(item.href + '/')
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900',
                )}
              >
                <span className="text-lg">{item.icon}</span>
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <div className="border-t border-gray-200 px-4 py-4 space-y-3">
        {/* Currency selector */}
        <div className="px-3">
          <label className="mb-1 block text-xs font-medium text-gray-500">Currency</label>
          <select
            value={currency}
            onChange={(e) => handleCurrencyChange(e.target.value)}
            className="w-full rounded-lg border border-gray-200 bg-gray-50 px-2.5 py-1.5 text-sm text-gray-700 focus:border-blue-400 focus:outline-none focus:ring-1 focus:ring-blue-400"
          >
            {SUPPORTED_CURRENCIES.map((c) => (
              <option key={c.code} value={c.code}>
                {c.symbol} {c.code} — {c.label}
              </option>
            ))}
          </select>
        </div>

        {/* User info + logout */}
        <div className="px-3">
          <p className="text-sm font-medium text-gray-900">{user?.name}</p>
          <p className="text-xs text-gray-500 truncate">{user?.email}</p>
        </div>
        <Button variant="ghost" size="sm" className="w-full justify-start" onClick={logout}>
          <span className="mr-2">🚪</span>
          Sign out
        </Button>
      </div>
    </aside>
  );
}
