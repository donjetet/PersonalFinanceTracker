import type { RecurringFreq, RecurringRule } from '@/types';

const STEP_DAYS: Record<RecurringFreq, number> = { DAILY: 1, WEEKLY: 7, MONTHLY: 0 };

export const FREQUENCY_LABELS: Record<RecurringFreq, string> = {
  DAILY: 'Daily',
  WEEKLY: 'Weekly',
  MONTHLY: 'Monthly',
};

function advance(date: Date, frequency: RecurringFreq): Date {
  const next = new Date(date);
  if (frequency === 'MONTHLY') {
    next.setMonth(next.getMonth() + 1);
  } else {
    next.setDate(next.getDate() + STEP_DAYS[frequency]);
  }
  return next;
}

/**
 * When the rule will next create a transaction, or null if it has finished.
 * Mirrors the server job: it steps forward from the last run (or the start
 * date) until it lands in the future.
 */
export function nextRunDate(rule: RecurringRule): Date | null {
  if (!rule.isActive) return null;

  const now = new Date();
  const end = rule.endDate ? new Date(rule.endDate) : null;
  const start = new Date(rule.startDate);

  let candidate = rule.lastRunAt ? advance(new Date(rule.lastRunAt), rule.frequency) : start;

  // Guarded loop: a daily rule left unrun for years shouldn't spin forever.
  for (let i = 0; i < 1000 && candidate < now; i += 1) {
    candidate = advance(candidate, rule.frequency);
  }

  if (end && candidate > end) return null;
  return candidate;
}
