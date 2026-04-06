import cron from 'node-cron';
import { prisma } from '../config/database';

export function startRecurringProcessor() {
  cron.schedule('0 0 * * *', async () => {
    console.log('[cron] Processing recurring transactions...');

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    try {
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

          console.log(`[cron] Created transaction for rule ${rule.id}`);
        }
      }
    } catch (err) {
      console.error('[cron] Error processing recurring transactions:', err);
    }
  });

  console.log('[cron] Recurring processor started');
}
