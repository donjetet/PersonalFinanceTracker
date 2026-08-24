import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import type {
  AnalyticsSummary,
  SpendingTrendItem,
  CategoryBreakdownItem,
  BudgetStatusItem,
} from '@/types';

export function useAnalyticsSummary(month?: number, year?: number) {
  return useQuery<AnalyticsSummary>({
    queryKey: ['analytics', 'summary', month, year],
    queryFn: () => api.get('/analytics/summary', { params: { month, year } }).then((r) => r.data),
  });
}

/** Monthly totals for the `months` periods ending with the given month. */
export function useSpendingTrend(months = 6, month?: number, year?: number) {
  return useQuery<SpendingTrendItem[]>({
    queryKey: ['analytics', 'spending-trend', months, month, year],
    queryFn: () =>
      api
        .get('/analytics/spending-trend', { params: { months, month, year } })
        .then((r) => r.data),
  });
}

export function useCategoryBreakdown(month?: number, year?: number, type = 'EXPENSE') {
  return useQuery<CategoryBreakdownItem[]>({
    queryKey: ['analytics', 'category-breakdown', month, year, type],
    queryFn: () =>
      api.get('/analytics/category-breakdown', { params: { month, year, type } }).then((r) => r.data),
  });
}

export function useBudgetStatus(month?: number, year?: number) {
  return useQuery<BudgetStatusItem[]>({
    queryKey: ['analytics', 'budget-status', month, year],
    queryFn: () =>
      api.get('/analytics/budget-status', { params: { month, year } }).then((r) => r.data),
  });
}
