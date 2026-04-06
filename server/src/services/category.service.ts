import { prisma } from '../config/database';
import { AppError } from '../middleware/errorHandler';
import type { CreateCategoryInput, UpdateCategoryInput } from '../validators/category.validator';

export async function getCategories(userId: string) {
  return prisma.category.findMany({
    where: { userId },
    orderBy: { name: 'asc' },
  });
}

export async function createCategory(userId: string, data: CreateCategoryInput) {
  return prisma.category.create({
    data: { ...data, userId },
  });
}

export async function updateCategory(
  userId: string,
  categoryId: string,
  data: UpdateCategoryInput,
) {
  const category = await prisma.category.findFirst({ where: { id: categoryId, userId } });
  if (!category) throw new AppError(404, 'Category not found');

  if (category.isSystem && data.name) {
    throw new AppError(400, 'Cannot rename system categories');
  }

  return prisma.category.update({ where: { id: categoryId }, data });
}

export async function deleteCategory(userId: string, categoryId: string) {
  const category = await prisma.category.findFirst({ where: { id: categoryId, userId } });
  if (!category) throw new AppError(404, 'Category not found');
  if (category.isSystem) throw new AppError(400, 'Cannot delete system categories');

  const txCount = await prisma.transaction.count({ where: { categoryId, userId } });
  if (txCount > 0) throw new AppError(400, 'Cannot delete category with existing transactions');

  await prisma.category.delete({ where: { id: categoryId } });
}
