import { cn } from '@/lib/utils';
import { useCurrency } from '@/providers/CurrencyProvider';
import type { TransactionType } from '@/types';

interface AmountProps {
  value: number;
  /** Income renders positive, expense negative. Omit for a plain signed value. */
  type?: TransactionType;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZES = {
  sm: 'text-sm',
  md: 'text-base',
  lg: 'text-lg',
  xl: 'text-2xl',
} as const;

/**
 * Renders money consistently. The sign is always present, so direction never
 * depends on colour alone, and figures are tabular so columns line up.
 */
export function Amount({ value, type, size = 'md', className }: AmountProps) {
  const { formatCurrency } = useCurrency();

  const signed = type ? (type === 'INCOME' ? Math.abs(value) : -Math.abs(value)) : value;
  const isNegative = signed < 0;
  const sign = signed === 0 ? '' : isNegative ? '-' : '+';

  return (
    <span
      className={cn(
        'tabular font-semibold',
        SIZES[size],
        isNegative ? 'text-negative-600' : 'text-positive-600',
        className,
      )}
    >
      <span aria-hidden="true">{sign}</span>
      {formatCurrency(Math.abs(signed))}
      <span className="sr-only">{isNegative ? ' out' : ' in'}</span>
    </span>
  );
}

/** A total that may be positive or negative — shows the sign, no in/out wording. */
export function Balance({
  value,
  size = 'lg',
  className,
}: {
  value: number;
  size?: keyof typeof SIZES;
  className?: string;
}) {
  const { formatCurrency } = useCurrency();

  return (
    <span className={cn('tabular font-semibold text-ink-900', SIZES[size], className)}>
      {value < 0 && <span aria-hidden="true">-</span>}
      {formatCurrency(Math.abs(value))}
      {value < 0 && <span className="sr-only">negative</span>}
    </span>
  );
}
