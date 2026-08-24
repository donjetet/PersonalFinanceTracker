import { cn } from '@/lib/utils';

/**
 * Placeholder block. Loading skeletons keep the layout from jumping, which
 * matters most on the dashboard where several cards resolve independently.
 */
export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('animate-pulse rounded bg-ink-100', className)} aria-hidden="true" />;
}
