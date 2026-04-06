import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import type { RecurringRule } from '@/types';

export function useRecurringRules() {
  return useQuery<RecurringRule[]>({
    queryKey: ['recurring'],
    queryFn: () => api.get('/recurring').then((r) => r.data),
  });
}

export function useCreateRecurringRule() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Omit<RecurringRule, 'id' | 'userId' | 'category' | 'createdAt' | 'lastRunAt'>) =>
      api.post('/recurring', data).then((r) => r.data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['recurring'] }),
  });
}

export function useUpdateRecurringRule() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...data }: Partial<RecurringRule> & { id: string }) =>
      api.patch(`/recurring/${id}`, data).then((r) => r.data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['recurring'] }),
  });
}

export function useDeleteRecurringRule() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.delete(`/recurring/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['recurring'] }),
  });
}
