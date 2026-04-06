import { prisma } from '../config/database';

export async function getSummary(userId: string, month: number, year: number) {
  const start = new Date(year, month - 1, 1);
  const end = new Date(year, month, 0, 23, 59, 59);

  const [incomeAgg, expenseAgg] = await Promise.all([
    prisma.transaction.aggregate({
      where: { userId, type: 'INCOME', date: { gte: start, lte: end } },
      _sum: { amount: true },
    }),
    prisma.transaction.aggregate({
      where: { userId, type: 'EXPENSE', date: { gte: start, lte: end } },
      _sum: { amount: true },
    }),
  ]);

  const totalIncome = incomeAgg._sum.amount ?? 0;
  const totalExpenses = expenseAgg._sum.amount ?? 0;
  const net = totalIncome - totalExpenses;
  const savingsRate = totalIncome > 0 ? (net / totalIncome) * 100 : 0;

  return { totalIncome, totalExpenses, net, savingsRate };
}

export async function getSpendingTrend(userId: string, months = 6) {
  const result = [];
  const now = new Date();

  for (let i = months - 1; i >= 0; i--) {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const start = new Date(date.getFullYear(), date.getMonth(), 1);
    const end = new Date(date.getFullYear(), date.getMonth() + 1, 0, 23, 59, 59);

    const [income, expense] = await Promise.all([
      prisma.transaction.aggregate({
        where: { userId, type: 'INCOME', date: { gte: start, lte: end } },
        _sum: { amount: true },
      }),
      prisma.transaction.aggregate({
        where: { userId, type: 'EXPENSE', date: { gte: start, lte: end } },
        _sum: { amount: true },
      }),
    ]);

    result.push({
      month: date.toLocaleString('default', { month: 'short' }),
      year: date.getFullYear(),
      income: income._sum.amount ?? 0,
      expense: expense._sum.amount ?? 0,
    });
  }

  return result;
}

export async function getCategoryBreakdown(
  userId: string,
  month: number,
  year: number,
  type: string = 'EXPENSE',
) {
  const start = new Date(year, month - 1, 1);
  const end = new Date(year, month, 0, 23, 59, 59);

  const grouped = await prisma.transaction.groupBy({
    by: ['categoryId'],
    where: { userId, type, date: { gte: start, lte: end } },
    _sum: { amount: true },
    orderBy: { _sum: { amount: 'desc' } },
  });

  const total = grouped.reduce((acc, g) => acc + (g._sum.amount ?? 0), 0);

  const categories = await prisma.category.findMany({
    where: { id: { in: grouped.map((g) => g.categoryId) } },
  });
  const catMap = new Map(categories.map((c) => [c.id, c]));

  return grouped.map((g) => {
    const cat = catMap.get(g.categoryId);
    const amount = g._sum.amount ?? 0;
    return {
      categoryId: g.categoryId,
      name: cat?.name ?? 'Unknown',
      icon: cat?.icon ?? '📌',
      color: cat?.color ?? '#94a3b8',
      amount,
      percentage: total > 0 ? (amount / total) * 100 : 0,
    };
  });
}

export async function getBudgetStatus(userId: string, month: number, year: number) {
  const start = new Date(year, month - 1, 1);
  const end = new Date(year, month, 0, 23, 59, 59);

  const budgets = await prisma.budget.findMany({
    where: { userId, month, year },
    include: { category: true },
  });

  return Promise.all(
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
      const percentage = (spent / budget.amount) * 100;
      return {
        ...budget,
        spent,
        percentage,
        isOverBudget: spent > budget.amount,
      };
    }),
  );
}
