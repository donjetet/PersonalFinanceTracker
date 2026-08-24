'use client';

import { cn } from '@/lib/utils';
import { useId, useState } from 'react';

interface TooltipProps {
  content: React.ReactNode;
  children: React.ReactNode;
  side?: 'top' | 'bottom';
  className?: string;
}

/**
 * Hover and focus tooltip. The wrapper is keyboard reachable and the bubble is
 * linked with aria-describedby, so the hint is not mouse-only.
 */
export function Tooltip({ content, children, side = 'top', className }: TooltipProps) {
  const [isVisible, setIsVisible] = useState(false);
  const id = useId();

  return (
    <span className={cn('relative inline-flex', className)}>
      {/* A real button, so the hint is reachable by keyboard and by tap. */}
      <button
        type="button"
        aria-describedby={isVisible ? id : undefined}
        aria-expanded={isVisible}
        onClick={() => setIsVisible((visible) => !visible)}
        onMouseEnter={() => setIsVisible(true)}
        onMouseLeave={() => setIsVisible(false)}
        onFocus={() => setIsVisible(true)}
        onBlur={() => setIsVisible(false)}
        className="inline-flex rounded"
      >
        {children}
      </button>
      {isVisible && (
        <span
          id={id}
          role="tooltip"
          className={cn(
            'pointer-events-none absolute left-1/2 z-50 w-max max-w-60 -translate-x-1/2 animate-fade-in rounded bg-ink-900 px-2 py-1 text-xs font-medium text-white shadow-md',
            side === 'top' ? 'bottom-full mb-1.5' : 'top-full mt-1.5',
          )}
        >
          {content}
        </span>
      )}
    </span>
  );
}
