import { ArrowDownRight, ArrowUpRight, Info, Minus, type LucideIcon } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { Tooltip } from '@/components/ui/Tooltip';
import { cn, percentChange } from '@/lib/utils';

interface StatTileProps {
  label: string;
  value: React.ReactNode;
  icon: LucideIcon;
  /** Current and prior values; renders a month-over-month delta when both exist. */
  current?: number;
  previous?: number;
  /** Which direction is a good outcome, so the delta is coloured honestly. */
  goodDirection?: 'up' | 'down' | 'none';
  /** Shown instead of the delta. */
  footnote?: React.ReactNode;
  /** Explains how the figure is calculated, behind an info tooltip. */
  hint?: string;
}

export function StatTile({
  label,
  value,
  icon: Icon,
  current,
  previous,
  goodDirection = 'up',
  footnote,
  hint,
}: StatTileProps) {
  const change =
    current !== undefined && previous !== undefined ? percentChange(current, previous) : null;

  return (
    <Card>
      <div className="flex items-start justify-between gap-2">
        <p className="flex items-center gap-1 text-sm font-medium text-ink-500">
          {label}
          {hint && (
            <Tooltip content={hint}>
              <Info className="h-3.5 w-3.5 text-ink-400" aria-hidden="true" />
              <span className="sr-only">What this means</span>
            </Tooltip>
          )}
        </p>
        <span
          aria-hidden="true"
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-ink-100 text-ink-500"
        >
          <Icon className="h-4 w-4" />
        </span>
      </div>
      <p className="mt-2.5">{value}</p>
      <div className="mt-1.5 min-h-[1.125rem] text-xs">
        {footnote ?? <Delta change={change} goodDirection={goodDirection} />}
      </div>
    </Card>
  );
}

function Delta({
  change,
  goodDirection,
}: {
  change: number | null;
  goodDirection: 'up' | 'down' | 'none';
}) {
  if (change === null) {
    return <span className="text-ink-400">No prior month to compare</span>;
  }

  const rounded = Math.abs(change) < 0.5 ? 0 : change;
  const isFlat = rounded === 0;
  const isUp = rounded > 0;
  const isGood = goodDirection === 'none' ? null : isUp === (goodDirection === 'up');
  const Icon = isFlat ? Minus : isUp ? ArrowUpRight : ArrowDownRight;

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 font-medium',
        isFlat || isGood === null
          ? 'text-ink-500'
          : isGood
            ? 'text-positive-600'
            : 'text-negative-600',
      )}
    >
      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      <span className="tabular">
        {isFlat ? 'Flat' : `${Math.abs(rounded).toFixed(Math.abs(rounded) < 10 ? 1 : 0)}%`}
      </span>
      <span className="font-normal text-ink-500">vs last month</span>
    </span>
  );
}

export function StatTileSkeleton() {
  return (
    <Card>
      <div className="flex items-start justify-between">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-7 w-7" />
      </div>
      <Skeleton className="mt-3 h-7 w-32" />
      <Skeleton className="mt-2 h-3 w-28" />
    </Card>
  );
}
