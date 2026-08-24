'use client';

import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';

const PRESETS = [
  '#3f6dc9',
  '#17945f',
  '#b8811a',
  '#cc4436',
  '#8b5cb8',
  '#0f8a9b',
  '#a8763f',
  '#9b4f72',
  '#5b7a9e',
  '#6b7382',
];

interface ColorPickerProps {
  value: string;
  onChange: (color: string) => void;
  error?: string;
}

/** Muted presets first, with a native picker as the escape hatch. */
export function ColorPicker({ value, onChange, error }: ColorPickerProps) {
  const normalized = value?.toLowerCase();

  return (
    <div className="space-y-1.5">
      <span className="block text-sm font-medium text-ink-700">Colour</span>
      <div role="radiogroup" aria-label="Category colour" className="flex flex-wrap items-center gap-1.5">
        {PRESETS.map((preset) => {
          const isSelected = preset === normalized;
          return (
            <button
              key={preset}
              type="button"
              role="radio"
              aria-checked={isSelected}
              aria-label={`Colour ${preset}`}
              onClick={() => onChange(preset)}
              className={cn(
                'flex h-7 w-7 items-center justify-center rounded-md transition-transform',
                isSelected ? 'scale-105' : 'hover:scale-105',
              )}
              style={{ backgroundColor: preset }}
            >
              {isSelected && <Check className="h-3.5 w-3.5 text-white" aria-hidden="true" />}
            </button>
          );
        })}
        <label className="ml-1 inline-flex cursor-pointer items-center gap-1.5 text-xs text-ink-500">
          <input
            type="color"
            value={value}
            onChange={(event) => onChange(event.target.value)}
            className="h-7 w-9 cursor-pointer rounded border border-ink-200 bg-white p-0.5"
          />
          Custom
        </label>
      </div>
      {error && <p className="text-xs text-negative-600">{error}</p>}
    </div>
  );
}
