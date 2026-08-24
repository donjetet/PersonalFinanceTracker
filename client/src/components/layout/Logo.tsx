import { cn } from '@/lib/utils';

/** Brand mark: three ascending bars, echoing the app's charts. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-ink-900',
        className,
      )}
    >
      <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none">
        <rect x="2" y="9" width="3" height="5" rx="1" fill="#9aa2b1" />
        <rect x="6.5" y="6" width="3" height="8" rx="1" fill="#cbd0d9" />
        <rect x="11" y="2" width="3" height="12" rx="1" fill="#ffffff" />
      </svg>
    </span>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn('flex items-center gap-2', className)}>
      <LogoMark />
      <span className="text-md font-semibold tracking-tight text-ink-900">Finance Tracker</span>
    </span>
  );
}
