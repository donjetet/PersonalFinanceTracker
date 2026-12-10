/**
 * In-memory stand-in for the parts of PrismaClient the tested code uses.
 *
 * It enforces the same unique constraints as prisma/schema.prisma
 * (User.email, RefreshToken.token) and throws Prisma's error codes, so the API
 * tests exercise real behaviour without needing a PostgreSQL server.
 * Query filtering that Prisma does in SQL (e.g. recurring-rule date ranges) is
 * not reimplemented here; tests seed only rows the query would return.
 */
/* eslint-disable @typescript-eslint/no-explicit-any */
type Row = Record<string, any>;

class FakePrismaError extends Error {
  constructor(public code: 'P2002' | 'P2025') {
    super(code === 'P2002' ? 'Unique constraint failed' : 'Record to delete does not exist.');
  }
}

function pick(row: Row | undefined, select?: Record<string, boolean>) {
  if (!row) return null;
  if (!select) return { ...row };
  return Object.fromEntries(Object.keys(select).filter((k) => select[k]).map((k) => [k, row[k]]));
}

export function createFakePrisma() {
  const users: Row[] = [];
  const refreshTokens: Row[] = [];
  const recurringRules: Row[] = [];
  const transactions: Row[] = [];
  let seq = 0;
  const nextId = () => `id_${++seq}`;

  const findUser = (where: Row) =>
    users.find((u) => (where.id ? u.id === where.id : u.email === where.email));

  return {
    users,
    refreshTokens,
    recurringRules,
    transactions,

    reset() {
      users.length = 0;
      refreshTokens.length = 0;
      recurringRules.length = 0;
      transactions.length = 0;
    },

    user: {
      findUnique: async ({ where, select }: Row) => pick(findUser(where), select),
      create: async ({ data }: Row) => {
        if (users.some((u) => u.email === data.email)) throw new FakePrismaError('P2002');
        const user = {
          id: nextId(),
          emailAlerts: true,
          currency: 'USD',
          createdAt: new Date(),
          ...data,
        };
        users.push(user);
        return { ...user };
      },
      update: async ({ where, data, select }: Row) => {
        const user = findUser(where);
        if (!user) throw new FakePrismaError('P2025');
        Object.assign(user, data);
        return pick(user, select);
      },
    },

    refreshToken: {
      create: async ({ data }: Row) => {
        if (refreshTokens.some((t) => t.token === data.token)) throw new FakePrismaError('P2002');
        const row = { id: nextId(), createdAt: new Date(), ...data };
        refreshTokens.push(row);
        return { ...row };
      },
      findUnique: async ({ where }: Row) =>
        pick(refreshTokens.find((t) => t.token === where.token)),
      delete: async ({ where }: Row) => {
        const i = refreshTokens.findIndex((t) => t.token === where.token);
        if (i < 0) throw new FakePrismaError('P2025');
        return refreshTokens.splice(i, 1)[0];
      },
      deleteMany: async ({ where }: Row) => {
        const before = refreshTokens.length;
        for (let i = refreshTokens.length - 1; i >= 0; i--) {
          if (refreshTokens[i].token === where.token) refreshTokens.splice(i, 1);
        }
        return { count: before - refreshTokens.length };
      },
    },

    // Default categories are seeded on sign-up; their content isn't under test.
    category: {
      upsert: async ({ create }: Row) => ({ id: nextId(), ...create }),
    },

    recurringRule: {
      findMany: async () => recurringRules.filter((r) => r.isActive).map((r) => ({ ...r })),
      update: async ({ where, data }: Row) => {
        const rule = recurringRules.find((r) => r.id === where.id);
        if (!rule) throw new FakePrismaError('P2025');
        return Object.assign(rule, data);
      },
    },

    transaction: {
      create: async ({ data }: Row) => {
        const row = { id: nextId(), ...data };
        transactions.push(row);
        return { ...row };
      },
    },
  };
}

export type FakePrisma = ReturnType<typeof createFakePrisma>;
