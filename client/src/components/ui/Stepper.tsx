import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StepperProps {
  steps: { key: string; label: string }[];
  /** Index of the step currently in progress. */
  current: number;
  className?: string;
}

/** Linear progress through a multi-step flow, with completed steps marked. */
export function Stepper({ steps, current, className }: StepperProps) {
  return (
    <ol className={cn('flex items-center gap-2 sm:gap-3', className)}>
      {steps.map((step, index) => {
        const isDone = index < current;
        const isActive = index === current;

        return (
          <li key={step.key} className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
            <span
              aria-current={isActive ? 'step' : undefined}
              className="flex min-w-0 items-center gap-2"
            >
              <span
                className={cn(
                  'tabular flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold transition-colors',
                  isDone
                    ? 'bg-positive-500 text-white'
                    : isActive
                      ? 'bg-ink-900 text-white'
                      : 'bg-ink-100 text-ink-500',
                )}
              >
                {isDone ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : index + 1}
              </span>
              <span
                className={cn(
                  'truncate text-sm',
                  isActive ? 'font-medium text-ink-900' : 'text-ink-500',
                )}
              >
                {step.label}
                {isDone && <span className="sr-only"> (completed)</span>}
              </span>
            </span>
            {index < steps.length - 1 && (
              <span
                aria-hidden="true"
                className={cn('h-px flex-1', isDone ? 'bg-positive-200' : 'bg-ink-200')}
              />
            )}
          </li>
        );
      })}
    </ol>
  );
}
