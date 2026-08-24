import { prisma } from '../config/database';

/** Sums income and expenses for an inclusive date window. */
async function sumByType(userId: string, start: Date, end: Date) {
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

  return { totalIncome, totalExpenses, net: totalIncome - totalExpenses };
}

export async function getSummary(userId: string, month: number, year: number) {
  const start = new Date(year, month - 1, 1);
  const end = new Date(year, month, 0, 23, 59, 59);
  const prevStart = new Date(year, month - 2, 1);
  const prevEnd = new Date(year, month - 1, 0, 23, 59, 59);

  const [current, previous, allTime, transactionCount] = await Promise.all([
    sumByType(userId, start, end),
    // The dashboard shows month-over-month movement, so the prior period is
    // aggregated in the same round trip.
    sumByType(userId, prevStart, prevEnd),
    sumByType(userId, new Date(0), end),
    prisma.transaction.count({ where: { userId, date: { gte: start, lte: end } } }),
  ]);

  const savingsRate = current.totalIncome > 0 ? (current.net / current.totalIncome) * 100 : 0;

  return {
    ...current,
    savingsRate,
    // Running balance up to the end of the selected period.
    balance: allTime.net,
    transactionCount,
    previous,
  };
}

/**
 * Monthly income/expense totals for the `months` periods ending with
 * `endMonth`/`endYear` (defaulting to the current month), so the chart can
 * follow whichever month the dashboard is showing.
 */
export async function getSpendingTrend(
  userId: string,
  months = 6,
  endMonth?: number,
  endYear?: number,
) {
  const now = new Date();
  const anchor = new Date(endYear ?? now.getFullYear(), (endMonth ?? now.getMonth() + 1) - 1, 1);

  const periods = Array.from({ length: months }, (_, index) => {
    const date = new Date(anchor.getFullYear(), anchor.getMonth() - (months - 1 - index), 1);
    return {
      date,
      start: new Date(date.getFullYear(), date.getMonth(), 1),
      end: new Date(date.getFullYear(), date.getMonth() + 1, 0, 23, 59, 59),
    };
  });

  return Promise.all(
    periods.map(async ({ date, start, end }) => {
      const totals = await sumByType(userId, start, end);
      return {
        month: date.toLocaleString('en-US', { month: 'short' }),
        year: date.getFullYear(),
        income: totals.totalIncome,
        expense: totals.totalExpenses,
      };
    }),
  );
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
      icon: cat?.icon ?? 'tag',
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
