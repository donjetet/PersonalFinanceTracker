import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import type {
  SortOrder,
  Transaction,
  TransactionListResponse,
  TransactionSortField,
} from '@/types';

export interface TransactionQuery {
  type?: string;
  categoryId?: string;
  startDate?: string;
  endDate?: string;
  search?: string;
  sortBy?: TransactionSortField;
  sortOrder?: SortOrder;
  page?: number;
  limit?: number;
}

export function useTransactions(filters: TransactionQuery = {}) {
  return useQuery<TransactionListResponse>({
    queryKey: ['transactions', filters],
    queryFn: () => {
      // Strip empty strings so they aren't sent as e.g. `?type=` which fails server-side enum validation
      const params = Object.fromEntries(
        Object.entries(filters).filter(([, v]) => v !== '' && v !== undefined && v !== null),
      );
      return api.get('/transactions', { params }).then((r) => r.data);
    },
    placeholderData: (previous) => previous,
  });
}

export function useTransaction(id: string) {
  return useQuery<Transaction>({
    queryKey: ['transactions', id],
    queryFn: () => api.get(`/transactions/${id}`).then((r) => r.data),
    enabled: !!id,
  });
}

export function useCreateTransaction() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Omit<Transaction, 'id' | 'userId' | 'category' | 'createdAt'>) =>
      api.post('/transactions', data).then((r) => r.data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['transactions'] });
      qc.invalidateQueries({ queryKey: ['analytics'] });
    },
  });
}

export function useUpdateTransaction() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...data }: Partial<Transaction> & { id: string }) =>
      api.patch(`/transactions/${id}`, data).then((r) => r.data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['transactions'] });
      qc.invalidateQueries({ queryKey: ['analytics'] });
    },
  });
}

export function useDeleteTransaction() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.delete(`/transactions/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['transactions'] });
      qc.invalidateQueries({ queryKey: ['analytics'] });
    },
  });
}
