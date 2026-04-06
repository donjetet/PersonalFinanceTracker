import { cn } from '@/lib/utils';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'income' | 'expense' | 'info' | 'warning' | 'success';
  className?: string;
}

export function Badge({ children, variant = 'info', className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium',
        {
          'bg-green-100 text-green-800': variant === 'income' || variant === 'success',
          'bg-red-100 text-red-800': variant === 'expense',
          'bg-blue-100 text-blue-800': variant === 'info',
          'bg-yellow-100 text-yellow-800': variant === 'warning',
        },
        className,
      )}
    >
      {children}
    </span>
  );
}
