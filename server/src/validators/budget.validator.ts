import { z } from 'zod';

export const createBudgetSchema = z.object({
  categoryId: z.string().cuid(),
  amount: z.number().positive(),
  month: z.number().min(1).max(12),
  year: z.number().min(2000).max(2100),
});

export const updateBudgetSchema = z.object({
  amount: z.number().positive(),
});

export type CreateBudgetInput = z.infer<typeof createBudgetSchema>;
export type UpdateBudgetInput = z.infer<typeof updateBudgetSchema>;
