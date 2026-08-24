import cron from 'node-cron';
import { prisma } from '../config/database';

/**
 * Generates transactions for every recurring rule that is due today.
 * Idempotent per day: lastRunAt gates re-runs, so calling this twice in one
 * day creates nothing the second time.
 */
export async function processRecurringRules(): Promise<{ created: number }> {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  let created = 0;

  const rules = await prisma.recurringRule.findMany({
    where: {
      isActive: true,
      startDate: { lte: today },
      OR: [{ endDate: null }, { endDate: { gte: today } }],
    },
  });

  for (const rule of rules) {
    const lastRun = rule.lastRunAt;

    let shouldRun = false;
    if (!lastRun) {
      shouldRun = true;
    } else {
      const last = new Date(lastRun);
      last.setHours(0, 0, 0, 0);

      if (rule.frequency === 'DAILY') {
        shouldRun = last < today;
      } else if (rule.frequency === 'WEEKLY') {
        const diff = (today.getTime() - last.getTime()) / (1000 * 60 * 60 * 24);
        shouldRun = diff >= 7;
      } else if (rule.frequency === 'MONTHLY') {
        shouldRun =
          today.getMonth() !== last.getMonth() || today.getFullYear() !== last.getFullYear();
      }
    }

    if (shouldRun) {
      await prisma.transaction.create({
        data: {
          type: rule.type,
          amount: rule.amount,
          description: rule.description,
          notes: rule.notes,
          date: today,
          userId: rule.userId,
          categoryId: rule.categoryId,
          recurringRuleId: rule.id,
        },
      });

      await prisma.recurringRule.update({
        where: { id: rule.id },
        data: { lastRunAt: today },
      });

      created += 1;
      console.log(`[recurring] Created transaction for rule ${rule.id}`);
    }
  }

  return { created };
}

/**
 * Local-dev only. On Vercel the same work is triggered by Vercel Cron hitting
 * /api/v1/jobs/recurring, because a serverless function has no long-lived
 * process to keep a node-cron timer alive.
 */
export function startRecurringProcessor() {
  cron.schedule('0 0 * * *', async () => {
    console.log('[cron] Processing recurring transactions...');
    try {
      const { created } = await processRecurringRules();
      console.log(`[cron] Done. Created ${created} transaction(s).`);
    } catch (err) {
      console.error('[cron] Error processing recurring transactions:', err);
    }
  });

  console.log('[cron] Recurring processor started');
}
