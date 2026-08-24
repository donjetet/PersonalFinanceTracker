'use client';

import { cn } from '@/lib/utils';
import { CATEGORY_ICONS } from '@/lib/categoryIcons';

interface IconPickerProps {
  value: string;
  onChange: (key: string) => void;
  /** Tints the selected icon with the category colour being edited. */
  color?: string;
  error?: string;
}

/**
 * Replaces the old free-text emoji field. A fixed set keeps every category
 * rendering in the same icon style, and there is nothing invalid to type.
 */
export function IconPicker({ value, onChange, color = '#3f6dc9', error }: IconPickerProps) {
  return (
    <div className="space-y-1.5">
      <span className="block text-sm font-medium text-ink-700">Icon</span>
      <div
        role="radiogroup"
        aria-label="Category icon"
        className="scrollbar-thin grid max-h-44 grid-cols-8 gap-1 overflow-y-auto rounded-md border border-ink-200 bg-ink-50 p-2"
      >
        {CATEGORY_ICONS.map((option) => {
          const isSelected = option.key === value;
          return (
            <button
              key={option.key}
              type="button"
              role="radio"
              aria-checked={isSelected}
              title={option.label}
              onClick={() => onChange(option.key)}
              className={cn(
                'flex h-8 w-8 items-center justify-center rounded transition-colors',
                isSelected ? 'ring-2 ring-offset-1' : 'text-ink-500 hover:bg-white hover:text-ink-800',
              )}
              style={
                isSelected
                  ? { backgroundColor: `${color}1f`, color, boxShadow: `0 0 0 2px ${color}` }
                  : undefined
              }
            >
              <option.Icon className="h-4 w-4" aria-hidden="true" />
              <span className="sr-only">{option.label}</span>
            </button>
          );
        })}
      </div>
      {error && <p className="text-xs text-negative-600">{error}</p>}
    </div>
  );
}
