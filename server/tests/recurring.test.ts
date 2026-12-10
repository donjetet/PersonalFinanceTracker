import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { FakePrisma } from './helpers/fakePrisma';

vi.mock('../src/config/database', async () => {
  const { createFakePrisma } = await import('./helpers/fakePrisma');
  return { prisma: createFakePrisma() };
});

const { default: app } = await import('../src/app');
const { processRecurringRules } = await import('../src/jobs/recurringProcessor');
const db = (await import('../src/config/database')).prisma as unknown as FakePrisma;

// Local-time dates, matching how the processor computes "today".
const TODAY = new Date(2026, 2, 15, 9, 30); // 15 March 2026, 09:30
const day = (y: number, m: number, d: number) => new Date(y, m - 1, d);

function addRule(overrides: Record<string, unknown> = {}) {
  const rule = {
    id: `rule_${db.recurringRules.length + 1}`,
    userId: 'user_1',
    categoryId: 'cat_1',
    type: 'EXPENSE',
    amount: 12.5,
    description: 'Gym membership',
    notes: null,
    frequency: 'MONTHLY',
    startDate: day(2026, 1, 1),
    endDate: null,
    isActive: true,
    lastRunAt: null,
    ...overrides,
  };
  db.recurringRules.push(rule);
  return rule;
}

beforeEach(() => {
  db.reset();
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(TODAY);
});

afterEach(() => vi.useRealTimers());

describe('processRecurringRules', () => {
  it.each([
    ['a rule that has never run', 'MONTHLY', null, 1],
    ['a daily rule that ran yesterday', 'DAILY', day(2026, 3, 14), 1],
    ['a daily rule that already ran today', 'DAILY', day(2026, 3, 15), 0],
    ['a weekly rule that ran 7 days ago', 'WEEKLY', day(2026, 3, 8), 1],
    ['a weekly rule that ran 6 days ago', 'WEEKLY', day(2026, 3, 9), 0],
    ['a monthly rule that ran last month', 'MONTHLY', day(2026, 2, 28), 1],
    ['a monthly rule that ran earlier this month', 'MONTHLY', day(2026, 3, 1), 0],
    ['a monthly rule that ran in the same month last year', 'MONTHLY', day(2025, 3, 10), 1],
  ])('handles %s', async (_label, frequency, lastRunAt, expected) => {
    addRule({ frequency, lastRunAt });

    const { created } = await processRecurringRules();

    expect(created).toBe(expected);
    expect(db.transactions).toHaveLength(expected);
  });

  it('copies the rule into a transaction dated today and records the run', async () => {
    const rule = addRule();

    await processRecurringRules();

    expect(db.transactions[0]).toMatchObject({
      type: rule.type,
      amount: rule.amount,
      description: rule.description,
      userId: rule.userId,
      categoryId: rule.categoryId,
      recurringRuleId: rule.id,
      date: day(2026, 3, 15),
    });
    expect(db.recurringRules[0].lastRunAt).toEqual(day(2026, 3, 15));
  });

  it('creates nothing the second time it runs on the same day', async () => {
    addRule({ frequency: 'DAILY' });

    expect((await processRecurringRules()).created).toBe(1);
    expect((await processRecurringRules()).created).toBe(0);
    expect(db.transactions).toHaveLength(1);
  });

  it('skips paused rules', async () => {
    addRule({ isActive: false });

    expect((await processRecurringRules()).created).toBe(0);
  });
});

describe('GET /jobs/recurring (Vercel Cron)', () => {
  it('rejects a request without the cron secret', async () => {
    addRule();
    const res = await request(app).get('/api/v1/jobs/recurring');

    expect(res.status).toBe(401);
    expect(db.transactions).toHaveLength(0);
  });

  it('rejects a wrong secret', async () => {
    const res = await request(app)
      .get('/api/v1/jobs/recurring')
      .set('Authorization', 'Bearer not-the-secret');

    expect(res.status).toBe(401);
  });

  it('processes due rules when called with the secret', async () => {
    addRule();
    addRule({ frequency: 'DAILY' });

    const res = await request(app)
      .get('/api/v1/jobs/recurring')
      .set('Authorization', 'Bearer test-cron-secret');

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ ok: true, created: 2 });
  });

  it('stays closed when no CRON_SECRET is configured', async () => {
    vi.stubEnv('CRON_SECRET', '');
    vi.resetModules();
    const { default: appWithoutSecret } = await import('../src/app');

    const res = await request(appWithoutSecret)
      .get('/api/v1/jobs/recurring')
      .set('Authorization', 'Bearer undefined');

    expect(res.status).toBe(401);
    vi.unstubAllEnvs();
  });
});
