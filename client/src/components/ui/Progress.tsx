import { cn } from '@/lib/utils';

type Tone = 'positive' | 'caution' | 'negative' | 'accent' | 'neutral';

const TONES: Record<Tone, string> = {
  positive: 'bg-positive-500',
  caution: 'bg-caution-500',
  negative: 'bg-negative-500',
  accent: 'bg-accent-500',
  neutral: 'bg-ink-400',
};

interface ProgressProps {
  /** 0-100. Values above 100 render full with an over-limit marker. */
  value: number;
  tone?: Tone;
  /** Accessible name, e.g. "Groceries budget used". */
  label: string;
  /** Text the assistive tech reads instead of the raw percentage. */
  valueText?: string;
  size?: 'sm' | 'md';
  className?: string;
}

export function Progress({
  value,
  tone = 'accent',
  label,
  valueText,
  size = 'md',
  className,
}: ProgressProps) {
  const clamped = Math.max(0, Math.min(value, 100));
  const isOver = value > 100;

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(clamped)}
      aria-valuetext={valueText}
      className={cn(
        'w-full overflow-hidden rounded-full bg-ink-100',
        size === 'sm' ? 'h-1.5' : 'h-2',
        className,
      )}
    >
      <div
        className={cn('h-full rounded-full transition-[width] duration-500', TONES[tone])}
        style={{ width: `${clamped}%` }}
      >
        {isOver && (
          // Subtle hatch signals "past the limit" without relying on colour.
          <div
            className="h-full w-full opacity-30"
            style={{
              backgroundImage:
                'repeating-linear-gradient(45deg, transparent, transparent 3px, #fff 3px, #fff 6px)',
            }}
          />
        )}
      </div>
    </div>
  );
}
