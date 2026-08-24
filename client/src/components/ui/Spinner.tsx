import { cn } from '@/lib/utils';
import { Loader2 } from 'lucide-react';

export function Spinner({ className, label }: { className?: string; label?: string }) {
  return (
    <Loader2
      role="status"
      aria-label={label ?? 'Loading'}
      className={cn('h-4 w-4 animate-spin text-ink-400', className)}
    />
  );
}

/** Full-area loading state for route transitions. */
export function PageSpinner({ label = 'Loading' }: { label?: string }) {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="flex flex-col items-center gap-2.5">
        <Spinner className="h-6 w-6" label={label} />
        <p className="text-sm text-ink-500">{label}</p>
      </div>
    </div>
  );
}
