import { prisma } from '../config/database';
import { AppError } from '../middleware/errorHandler';
import type { CreateBudgetInput, UpdateBudgetInput } from '../validators/budget.validator';

export async function getBudgets(userId: string, month?: number, year?: number) {
  const now = new Date();
  const m = month ?? now.getMonth() + 1;
  const y = year ?? now.getFullYear();

  const start = new Date(y, m - 1, 1);
  const end = new Date(y, m, 0, 23, 59, 59);

  const budgets = await prisma.budget.findMany({
    where: { userId, month: m, year: y },
    include: { category: true },
    orderBy: { category: { name: 'asc' } },
  });

  const budgetsWithSpent = await Promise.all(
    budgets.map(async (budget) => {
      const agg = await prisma.transaction.aggregate({
        where: {
          userId,
          categoryId: budget.categoryId,
          type: 'EXPENSE',
          date: { gte: start, lte: end },
        },
        _sum: { amount: true },
      });
      const spent = agg._sum.amount ?? 0;
      return { ...budget, spent };
    }),
  );

  return budgetsWithSpent;
}

export async function createBudget(userId: string, data: CreateBudgetInput) {
  const category = await prisma.category.findFirst({ where: { id: data.categoryId, userId } });
  if (!category) throw new AppError(404, 'Category not found');

  return prisma.budget.upsert({
    where: {
      userId_categoryId_month_year: {
        userId,
        categoryId: data.categoryId,
        month: data.month,
        year: data.year,
      },
    },
    create: { ...data, userId },
    update: { amount: data.amount },
    include: { category: true },
  });
}

export async function updateBudget(userId: string, id: string, data: UpdateBudgetInput) {
  const budget = await prisma.budget.findFirst({ where: { id, userId } });
  if (!budget) throw new AppError(404, 'Budget not found');
  return prisma.budget.update({ where: { id }, data, include: { category: true } });
}

export async function deleteBudget(userId: string, id: string) {
  const budget = await prisma.budget.findFirst({ where: { id, userId } });
  if (!budget) throw new AppError(404, 'Budget not found');
  await prisma.budget.delete({ where: { id } });
}
