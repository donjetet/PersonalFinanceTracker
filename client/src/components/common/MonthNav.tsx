'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button, IconButton } from '@/components/ui/Button';
import { getMonthName, isCurrentMonth, isFutureMonth, shiftMonth } from '@/lib/utils';

interface MonthNavProps {
  month: number;
  year: number;
  onChange: (value: { month: number; year: number }) => void;
  className?: string;
}

/**
 * Period stepper. Replaces the month/year select pair — one control, and it
 * never lets you page into the future where there is no data.
 */
export function MonthNav({ month, year, onChange, className }: MonthNavProps) {
  const next = shiftMonth(month, year, 1);
  const atLatest = isFutureMonth(next.month, next.year);
  const showToday = !isCurrentMonth(month, year);

  return (
    <div className={className}>
      <div className="flex items-center gap-1.5">
        <div className="flex items-center rounded-md border border-ink-200 bg-white shadow-xs">
          <IconButton
            label="Previous month"
            icon={ChevronLeft}
            onClick={() => onChange(shiftMonth(month, year, -1))}
            className="rounded-r-none"
          />
          <span
            className="min-w-36 border-x border-ink-200 px-3 text-center text-base font-medium text-ink-900"
            aria-live="polite"
          >
            {getMonthName(month, year)}
          </span>
          <IconButton
            label="Next month"
            icon={ChevronRight}
            onClick={() => onChange(next)}
            disabled={atLatest}
            className="rounded-l-none"
          />
        </div>
        {showToday && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              const now = new Date();
              onChange({ month: now.getMonth() + 1, year: now.getFullYear() });
            }}
          >
            This month
          </Button>
        )}
      </div>
    </div>
  );
}
