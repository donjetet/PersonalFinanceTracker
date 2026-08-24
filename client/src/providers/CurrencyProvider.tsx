'use client';

import { createContext, useContext, useMemo } from 'react';
import { useAuth } from './AuthProvider';
import { currencySymbol, formatCompactCurrency, formatCurrency } from '@/lib/utils';

interface CurrencyContextValue {
  currency: string;
  symbol: string;
  formatCurrency: (amount: number) => string;
  /** Short form for chart axes and other tight spaces. */
  formatCompact: (amount: number) => string;
}

const CurrencyContext = createContext<CurrencyContextValue | null>(null);

export const SUPPORTED_CURRENCIES = [
  { code: 'USD', label: 'US Dollar', symbol: '$' },
  { code: 'EUR', label: 'Euro', symbol: '€' },
  { code: 'GBP', label: 'British Pound', symbol: '£' },
  { code: 'JPY', label: 'Japanese Yen', symbol: '¥' },
  { code: 'CAD', label: 'Canadian Dollar', symbol: 'CA$' },
  { code: 'AUD', label: 'Australian Dollar', symbol: 'A$' },
  { code: 'CHF', label: 'Swiss Franc', symbol: 'CHF' },
  { code: 'CNY', label: 'Chinese Yuan', symbol: 'CN¥' },
  { code: 'INR', label: 'Indian Rupee', symbol: '₹' },
  { code: 'BRL', label: 'Brazilian Real', symbol: 'R$' },
  { code: 'MXN', label: 'Mexican Peso', symbol: 'MX$' },
  { code: 'KRW', label: 'South Korean Won', symbol: '₩' },
  { code: 'SGD', label: 'Singapore Dollar', symbol: 'S$' },
  { code: 'AED', label: 'UAE Dirham', symbol: 'AED' },
  { code: 'TRY', label: 'Turkish Lira', symbol: '₺' },
  { code: 'PLN', label: 'Polish Zloty', symbol: 'zł' },
];

/**
 * Formatting only. The user's currency lives on their profile, so it is read
 * from auth state and changed through `updateProfile` — one source of truth.
 */
export function CurrencyProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const currency = user?.currency ?? 'USD';

  const value = useMemo<CurrencyContextValue>(
    () => ({
      currency,
      symbol: currencySymbol(currency),
      formatCurrency: (amount) => formatCurrency(amount, currency),
      formatCompact: (amount) => formatCompactCurrency(amount, currency),
    }),
    [currency],
  );

  return <CurrencyContext.Provider value={value}>{children}</CurrencyContext.Provider>;
}

export function useCurrency() {
  const ctx = useContext(CurrencyContext);
  if (!ctx) throw new Error('useCurrency must be used within CurrencyProvider');
  return ctx;
}
