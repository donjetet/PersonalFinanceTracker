import { Router } from 'express';
import { env } from '../config/env';
import { processRecurringRules } from '../jobs/recurringProcessor';

const router = Router();

/**
 * Triggered by Vercel Cron (see vercel.json). Vercel sends
 * `Authorization: Bearer $CRON_SECRET` when a CRON_SECRET env var is set.
 */
router.get('/recurring', async (req, res, next) => {
  if (!env.CRON_SECRET || req.headers.authorization !== `Bearer ${env.CRON_SECRET}`) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  try {
    const { created } = await processRecurringRules();
    res.json({ ok: true, created });
  } catch (err) {
    next(err);
  }
});

export default router;
