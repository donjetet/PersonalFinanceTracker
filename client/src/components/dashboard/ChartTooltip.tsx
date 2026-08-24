'use client';

import { cn } from '@/lib/utils';

export interface TooltipEntry {
  name?: string;
  value?: number;
  color?: string;
  dataKey?: string | number;
}

interface ChartTooltipProps {
  active?: boolean;
  label?: string;
  payload?: TooltipEntry[];
  format: (value: number) => string;
  /** Extra line under the series, e.g. a computed net. */
  footer?: (payload: TooltipEntry[]) => React.ReactNode;
}

/**
 * One tooltip for every chart: same surface, same type scale, values right
 * aligned and tabular so they are comparable.
 */
export function ChartTooltip({ active, label, payload, format, footer }: ChartTooltipProps) {
  if (!active || !payload?.length) return null;

  return (
    <div className="min-w-40 rounded-md border border-ink-200 bg-white p-2.5 shadow-md">
      {label && <p className="mb-1.5 text-xs font-semibold text-ink-900">{label}</p>}
      <ul className="space-y-1">
        {payload.map((entry) => (
          <li
            key={String(entry.dataKey ?? entry.name)}
            className="flex items-center justify-between gap-4 text-xs"
          >
            <span className="flex items-center gap-1.5 text-ink-600">
              <span
                aria-hidden="true"
                className="h-2 w-2 shrink-0 rounded-sm"
                style={{ backgroundColor: entry.color }}
              />
              {entry.name}
            </span>
            <span className="tabular font-medium text-ink-900">{format(entry.value ?? 0)}</span>
          </li>
        ))}
      </ul>
      {footer && <div className="mt-1.5 border-t border-ink-100 pt-1.5">{footer(payload)}</div>}
    </div>
  );
}

interface LegendProps {
  items: { label: string; color: string }[];
  className?: string;
}

/** Static legend, rendered in the card header rather than inside the plot. */
export function ChartLegend({ items, className }: LegendProps) {
  return (
    <ul className={cn('flex flex-wrap items-center gap-x-3 gap-y-1', className)}>
      {items.map((item) => (
        <li key={item.label} className="flex items-center gap-1.5 text-xs text-ink-600">
          <span
            aria-hidden="true"
            className="h-2 w-2 rounded-sm"
            style={{ backgroundColor: item.color }}
          />
          {item.label}
        </li>
      ))}
    </ul>
  );
}
