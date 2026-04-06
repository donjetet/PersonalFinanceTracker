'use client';

import { useCategories } from '@/hooks/useCategories';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';

interface Filters {
  type: string;
  categoryId: string;
  startDate: string;
  endDate: string;
  search: string;
}

interface Props {
  filters: Filters;
  onChange: (filters: Filters) => void;
  onReset: () => void;
}

export function TransactionFilters({ filters, onChange, onReset }: Props) {
  const { data: categories } = useCategories();

  const update = (key: keyof Filters, value: string) =>
    onChange({ ...filters, [key]: value });

  const categoryOptions = [
    { value: '', label: 'All categories' },
    ...(categories?.map((c) => ({ value: c.id, label: `${c.icon} ${c.name}` })) ?? []),
  ];

  return (
    <div className="flex flex-wrap gap-3 rounded-xl border border-gray-200 bg-white p-4">
      <Input
        placeholder="Search..."
        value={filters.search}
        onChange={(e) => update('search', e.target.value)}
        className="w-full sm:w-40"
      />
      <Select
        options={[
          { value: '', label: 'All types' },
          { value: 'INCOME', label: 'Income' },
          { value: 'EXPENSE', label: 'Expense' },
        ]}
        value={filters.type}
        onChange={(e) => update('type', e.target.value)}
        className="w-full sm:w-36"
      />
      <Select
        options={categoryOptions}
        value={filters.categoryId}
        onChange={(e) => update('categoryId', e.target.value)}
        className="w-full sm:w-44"
      />
      <Input
        type="date"
        value={filters.startDate}
        onChange={(e) => update('startDate', e.target.value)}
        className="w-full sm:w-40"
      />
      <Input
        type="date"
        value={filters.endDate}
        onChange={(e) => update('endDate', e.target.value)}
        className="w-full sm:w-40"
      />
      <Button variant="secondary" size="sm" onClick={onReset}>
        Reset
      </Button>
    </div>
  );
}
