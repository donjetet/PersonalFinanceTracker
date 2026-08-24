import { Request, Response, NextFunction } from 'express';
import * as analyticsService from '../services/analytics.service';

function getMonthYear(req: Request) {
  const now = new Date();
  const month = req.query.month ? Number(req.query.month) : now.getMonth() + 1;
  const year = req.query.year ? Number(req.query.year) : now.getFullYear();
  return { month, year };
}

export async function summary(req: Request, res: Response, next: NextFunction) {
  try {
    const { month, year } = getMonthYear(req);
    const data = await analyticsService.getSummary(req.user!.id, month, year);
    res.json(data);
  } catch (err) {
    next(err);
  }
}

export async function spendingTrend(req: Request, res: Response, next: NextFunction) {
  try {
    const months = req.query.months ? Number(req.query.months) : 6;
    const { month, year } = getMonthYear(req);
    const data = await analyticsService.getSpendingTrend(req.user!.id, months, month, year);
    res.json(data);
  } catch (err) {
    next(err);
  }
}

export async function categoryBreakdown(req: Request, res: Response, next: NextFunction) {
  try {
    const { month, year } = getMonthYear(req);
    const type = (req.query.type as string) || 'EXPENSE';
    const data = await analyticsService.getCategoryBreakdown(req.user!.id, month, year, type);
    res.json(data);
  } catch (err) {
    next(err);
  }
}

export async function budgetStatus(req: Request, res: Response, next: NextFunction) {
  try {
    const { month, year } = getMonthYear(req);
    const data = await analyticsService.getBudgetStatus(req.user!.id, month, year);
    res.json(data);
  } catch (err) {
    next(err);
  }
}
