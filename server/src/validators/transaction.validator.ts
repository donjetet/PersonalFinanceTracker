import { z } from 'zod';

export const createTransactionSchema = z.object({
  type: z.enum(['INCOME', 'EXPENSE']),
  amount: z.number().positive(),
  description: z.string().min(1).max(200),
  notes: z.string().max(500).optional(),
  date: z.string().datetime(),
  categoryId: z.string().cuid(),
});

export const updateTransactionSchema = createTransactionSchema.partial();

const emptyToUndefined = z.string().transform((v) => (v === '' ? undefined : v));

export const transactionFiltersSchema = z.object({
  type: emptyToUndefined.pipe(z.enum(['INCOME', 'EXPENSE']).optional()).optional(),
  categoryId: emptyToUndefined.pipe(z.string().optional()).optional(),
  startDate: emptyToUndefined.pipe(z.string().optional()).optional(),
  endDate: emptyToUndefined.pipe(z.string().optional()).optional(),
  search: emptyToUndefined.pipe(z.string().optional()).optional(),
  sortBy: emptyToUndefined
    .pipe(z.enum(['date', 'amount', 'description', 'category']).optional())
    .optional(),
  sortOrder: emptyToUndefined.pipe(z.enum(['asc', 'desc']).optional()).optional(),
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(100).default(20),
});

export type CreateTransactionInput = z.infer<typeof createTransactionSchema>;
export type UpdateTransactionInput = z.infer<typeof updateTransactionSchema>;
