import { z } from 'zod';

export const createRecurringSchema = z.object({
  type: z.enum(['INCOME', 'EXPENSE']),
  amount: z.number().positive(),
  description: z.string().min(1).max(200),
  notes: z.string().max(500).optional(),
  categoryId: z.string().cuid(),
  frequency: z.enum(['DAILY', 'WEEKLY', 'MONTHLY']),
  startDate: z.string().datetime(),
  endDate: z.string().datetime().optional(),
});

export const updateRecurringSchema = z.object({
  amount: z.number().positive().optional(),
  endDate: z.string().datetime().optional().nullable(),
  isActive: z.boolean().optional(),
});

export type CreateRecurringInput = z.infer<typeof createRecurringSchema>;
export type UpdateRecurringInput = z.infer<typeof updateRecurringSchema>;
