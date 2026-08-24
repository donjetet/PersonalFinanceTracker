import { prisma } from '../config/database';
import { AppError } from '../middleware/errorHandler';
import { sendBudgetAlert } from './email.service';
import type {
  CreateTransactionInput,
  UpdateTransactionInput,
} from '../validators/transaction.validator';

interface Filters {
  type?: string;
  categoryId?: string;
  startDate?: string;
  endDate?: string;
  search?: string;
  sortBy?: SortField;
  sortOrder?: 'asc' | 'desc';
  page: number;
  limit: number;
}

type SortField = 'date' | 'amount' | 'description' | 'category';

/** Maps the client's sort field onto a Prisma order clause. */
function buildOrderBy(sortBy: SortField = 'date', sortOrder: 'asc' | 'desc' = 'desc') {
  if (sortBy === 'category') return [{ category: { name: sortOrder } }, { date: 'desc' as const }];
  if (sortBy === 'date') return [{ date: sortOrder }, { createdAt: sortOrder }];
  return [{ [sortBy]: sortOrder }];
}

export async function getTransactions(userId: string, filters: Filters) {
  const where: Record<string, unknown> = { userId };

  if (filters.type) where.type = filters.type;
  if (filters.categoryId) where.categoryId = filters.categoryId;
  if (filters.search) {
    // Case-insensitive, and notes count as searchable text too.
    where.OR = [
      { description: { contains: filters.search, mode: 'insensitive' } },
      { notes: { contains: filters.search, mode: 'insensitive' } },
    ];
  }
  if (filters.startDate || filters.endDate) {
    where.date = {
      ...(filters.startDate && { gte: new Date(filters.startDate) }),
      ...(filters.endDate && { lte: new Date(filters.endDate) }),
    };
  }

  const [total, items] = await Promise.all([
    prisma.transaction.count({ where }),
    prisma.transaction.findMany({
      where,
      include: { category: true },
      orderBy: buildOrderBy(filters.sortBy, filters.sortOrder),
      skip: (filters.page - 1) * filters.limit,
      take: filters.limit,
    }),
  ]);

  return { items, total, page: filters.page, limit: filters.limit };
}

export async function getTransaction(userId: string, id: string) {
  const tx = await prisma.transaction.findFirst({
    where: { id, userId },
    include: { category: true },
  });
  if (!tx) throw new AppError(404, 'Transaction not found');
  return tx;
}

export async function createTransaction(
  userId: string,
  data: CreateTransactionInput,
  user?: { email: string; name: string; emailAlerts: boolean },
) {
  const category = await prisma.category.findFirst({
    where: { id: data.categoryId, userId },
  });
  if (!category) throw new AppError(404, 'Category not found');

  const tx = await prisma.transaction.create({
    data: { ...data, date: new Date(data.date), userId },
    include: { category: true },
  });

  if (data.type === 'EXPENSE' && user?.emailAlerts) {
    checkBudgetAlert(userId, data.categoryId, user).catch(console.error);
  }

  return tx;
}

async function checkBudgetAlert(
  userId: string,
  categoryId: string,
  user: { email: string; name: string; emailAlerts: boolean },
) {
  const now = new Date();
  const month = now.getMonth() + 1;
  const year = now.getFullYear();

  const budget = await prisma.budget.findUnique({
    where: { userId_categoryId_month_year: { userId, categoryId, month, year } },
    include: { category: true },
  });
  if (!budget) return;

  const start = new Date(year, month - 1, 1);
  const end = new Date(year, month, 0, 23, 59, 59);

  const agg = await prisma.transaction.aggregate({
    where: { userId, categoryId, type: 'EXPENSE', date: { gte: start, lte: end } },
    _sum: { amount: true },
  });

  const spent = agg._sum.amount ?? 0;
  const pct = spent / budget.amount;

  if (pct >= 0.8) {
    await sendBudgetAlert(user.email, user.name, budget.category.name, spent, budget.amount);
  }
}

export async function updateTransaction(
  userId: string,
  id: string,
  data: UpdateTransactionInput,
) {
  const tx = await prisma.transaction.findFirst({ where: { id, userId } });
  if (!tx) throw new AppError(404, 'Transaction not found');

  return prisma.transaction.update({
    where: { id },
    data: { ...data, ...(data.date && { date: new Date(data.date) }) },
    include: { category: true },
  });
}

export async function deleteTransaction(userId: string, id: string) {
  const tx = await prisma.transaction.findFirst({ where: { id, userId } });
  if (!tx) throw new AppError(404, 'Transaction not found');
  await prisma.transaction.delete({ where: { id } });
}
