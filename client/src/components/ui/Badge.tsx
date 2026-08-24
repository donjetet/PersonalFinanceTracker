import { cn } from '@/lib/utils';
import type { LucideIcon } from 'lucide-react';

type Tone = 'neutral' | 'positive' | 'negative' | 'caution' | 'accent';

interface BadgeProps {
  children: React.ReactNode;
  tone?: Tone;
  icon?: LucideIcon;
  className?: string;
}

const TONES: Record<Tone, string> = {
  neutral: 'bg-ink-100 text-ink-700 ring-ink-200',
  positive: 'bg-positive-50 text-positive-700 ring-positive-200',
  negative: 'bg-negative-50 text-negative-700 ring-negative-200',
  caution: 'bg-caution-50 text-caution-700 ring-caution-200',
  accent: 'bg-accent-50 text-accent-700 ring-accent-200',
};

/**
 * Status pill. Pairs an icon with the label so meaning never rests on colour
 * alone.
 */
export function Badge({ children, tone = 'neutral', icon: Icon, className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-xs font-medium ring-1 ring-inset',
        TONES[tone],
        className,
      )}
    >
      {Icon && <Icon className="h-3 w-3" aria-hidden="true" />}
      {children}
    </span>
  );
}
