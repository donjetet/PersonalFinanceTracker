'use client';

import { Search, SlidersHorizontal, X } from 'lucide-react';
import { useState } from 'react';
import { Button, IconButton } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { Select } from '@/components/ui/Select';
import { useCategories } from '@/hooks/useCategories';
import { formatDate } from '@/lib/utils';

export interface TransactionFilterValues {
  type: string;
  categoryId: string;
  startDate: string;
  endDate: string;
  search: string;
}

interface Props {
  filters: TransactionFilterValues;
  onChange: (filters: TransactionFilterValues) => void;
  onReset: () => void;
}

/**
 * Filter bar. Search and type stay visible because they are used constantly;
 * category and date range sit behind a disclosure so the toolbar stays quiet.
 * Whatever is active is always summarised as removable chips.
 */
export function TransactionFilters({ filters, onChange, onReset }: Props) {
  const { data: categories } = useCategories();
  const [isExpanded, setIsExpanded] = useState(false);

  const update = (key: keyof TransactionFilterValues, value: string) =>
    onChange({ ...filters, [key]: value });

  const advancedCount = [filters.categoryId, filters.startDate, filters.endDate].filter(Boolean)
    .length;
  const hasAny = advancedCount > 0 || Boolean(filters.search) || Boolean(filters.type);

  const categoryName = categories?.find((category) => category.id === filters.categoryId)?.name;

  return (
    <div className="rounded-lg border border-ink-200 bg-white shadow-xs">
      <div className="flex flex-wrap items-center gap-2 p-2.5">
        <div className="relative min-w-48 flex-1 sm:max-w-xs">
          <Input
            aria-label="Search transactions"
            placeholder="Search description or notes"
            icon={Search}
            value={filters.search}
            onChange={(event) => update('search', event.target.value)}
            className={filters.search ? 'pr-9' : undefined}
          />
          {filters.search && (
            <IconButton
              label="Clear search"
              icon={X}
              size="sm"
              onClick={() => update('search', '')}
              className="absolute right-1 top-1"
            />
          )}
        </div>

        <SegmentedControl
          label="Transaction type"
          value={filters.type}
          onChange={(value) => update('type', value)}
          options={[
            { value: '', label: 'All' },
            { value: 'INCOME', label: 'Income' },
            { value: 'EXPENSE', label: 'Expenses' },
          ]}
        />

        <Button
          variant="secondary"
          icon={SlidersHorizontal}
          onClick={() => setIsExpanded((open) => !open)}
          aria-expanded={isExpanded}
        >
          Filters
          {advancedCount > 0 && (
            <span className="tabular ml-0.5 rounded bg-ink-900 px-1 text-2xs font-semibold text-white">
              {advancedCount}
            </span>
          )}
        </Button>

        {hasAny && (
          <Button variant="ghost" onClick={onReset}>
            Clear all
          </Button>
        )}
      </div>

      {isExpanded && (
        <div className="grid gap-3 border-t border-ink-200 p-3 sm:grid-cols-3">
          <Select
            label="Category"
            value={filters.categoryId}
            onChange={(event) => update('categoryId', event.target.value)}
            options={[
              { value: '', label: 'All categories' },
              ...(categories ?? []).map((category) => ({
                value: category.id,
                label: category.name,
              })),
            ]}
          />
          <Input
            label="From"
            type="date"
            max={filters.endDate || undefined}
            value={filters.startDate}
            onChange={(event) => update('startDate', event.target.value)}
          />
          <Input
            label="To"
            type="date"
            min={filters.startDate || undefined}
            value={filters.endDate}
            onChange={(event) => update('endDate', event.target.value)}
          />
        </div>
      )}

      {!isExpanded && advancedCount > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 border-t border-ink-200 px-3 py-2">
          {categoryName && (
            <FilterChip label={categoryName} onRemove={() => update('categoryId', '')} />
          )}
          {filters.startDate && (
            <FilterChip
              label={`From ${formatDate(filters.startDate)}`}
              onRemove={() => update('startDate', '')}
            />
          )}
          {filters.endDate && (
            <FilterChip
              label={`To ${formatDate(filters.endDate)}`}
              onRemove={() => update('endDate', '')}
            />
          )}
        </div>
      )}
    </div>
  );
}

function FilterChip({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <span className="inline-flex items-center gap-1 rounded bg-ink-100 py-0.5 pl-2 pr-0.5 text-xs font-medium text-ink-700">
      {label}
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Remove filter: ${label}`}
        className="rounded p-0.5 text-ink-500 transition-colors hover:bg-ink-200 hover:text-ink-900"
      >
        <X className="h-3 w-3" aria-hidden="true" />
      </button>
    </span>
  );
}
