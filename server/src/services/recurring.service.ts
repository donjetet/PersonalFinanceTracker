import { prisma } from '../config/database';
import { AppError } from '../middleware/errorHandler';
import type { CreateRecurringInput, UpdateRecurringInput } from '../validators/recurring.validator';

export async function getRecurringRules(userId: string) {
  return prisma.recurringRule.findMany({
    where: { userId },
    include: { category: true },
    orderBy: { createdAt: 'desc' },
  });
}

export async function createRecurringRule(userId: string, data: CreateRecurringInput) {
  const category = await prisma.category.findFirst({ where: { id: data.categoryId, userId } });
  if (!category) throw new AppError(404, 'Category not found');

  return prisma.recurringRule.create({
    data: {
      ...data,
      userId,
      startDate: new Date(data.startDate),
      endDate: data.endDate ? new Date(data.endDate) : null,
    },
    include: { category: true },
  });
}

export async function updateRecurringRule(
  userId: string,
  id: string,
  data: UpdateRecurringInput,
) {
  const rule = await prisma.recurringRule.findFirst({ where: { id, userId } });
  if (!rule) throw new AppError(404, 'Recurring rule not found');

  if (data.categoryId) {
    const category = await prisma.category.findFirst({ where: { id: data.categoryId, userId } });
    if (!category) throw new AppError(404, 'Category not found');
  }

  return prisma.recurringRule.update({
    where: { id },
    data: {
      ...data,
      ...(data.startDate !== undefined && { startDate: new Date(data.startDate) }),
      ...(data.endDate !== undefined && {
        endDate: data.endDate ? new Date(data.endDate) : null,
      }),
    },
    include: { category: true },
  });
}

export async function deleteRecurringRule(userId: string, id: string) {
  const rule = await prisma.recurringRule.findFirst({ where: { id, userId } });
  if (!rule) throw new AppError(404, 'Recurring rule not found');
  await prisma.recurringRule.delete({ where: { id } });
}
