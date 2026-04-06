import { Card } from '@/components/ui/Card';
import { useCurrency } from '@/providers/CurrencyProvider';
import type { AnalyticsSummary } from '@/types';

interface Props {
  summary: AnalyticsSummary;
}

export function SummaryCards({ summary }: Props) {
  const { formatCurrency } = useCurrency();
  const cards = [
    {
      label: 'Total Income',
      value: formatCurrency(summary.totalIncome),
      icon: '📈',
      color: 'text-green-600',
      bg: 'bg-green-50',
    },
    {
      label: 'Total Expenses',
      value: formatCurrency(summary.totalExpenses),
      icon: '📉',
      color: 'text-red-600',
      bg: 'bg-red-50',
    },
    {
      label: 'Net Balance',
      value: formatCurrency(summary.net),
      icon: '💰',
      color: summary.net >= 0 ? 'text-green-600' : 'text-red-600',
      bg: summary.net >= 0 ? 'bg-green-50' : 'bg-red-50',
    },
    {
      label: 'Savings Rate',
      value: `${summary.savingsRate.toFixed(1)}%`,
      icon: '🏦',
      color: summary.savingsRate >= 20 ? 'text-green-600' : 'text-yellow-600',
      bg: summary.savingsRate >= 20 ? 'bg-green-50' : 'bg-yellow-50',
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {cards.map((card) => (
        <Card key={card.label} className="flex items-center gap-4">
          <div className={`flex h-12 w-12 items-center justify-center rounded-full text-2xl ${card.bg}`}>
            {card.icon}
          </div>
          <div>
            <p className="text-sm text-gray-500">{card.label}</p>
            <p className={`text-xl font-bold ${card.color}`}>{card.value}</p>
          </div>
        </Card>
      ))}
    </div>
  );
}
