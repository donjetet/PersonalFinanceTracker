import { Request, Response, NextFunction } from 'express';
import * as budgetService from '../services/budget.service';

export async function list(req: Request, res: Response, next: NextFunction) {
  try {
    const month = req.query.month ? Number(req.query.month) : undefined;
    const year = req.query.year ? Number(req.query.year) : undefined;
    const budgets = await budgetService.getBudgets(req.user!.id, month, year);
    res.json(budgets);
  } catch (err) {
    next(err);
  }
}

export async function create(req: Request, res: Response, next: NextFunction) {
  try {
    const budget = await budgetService.createBudget(req.user!.id, req.body);
    res.status(201).json(budget);
  } catch (err) {
    next(err);
  }
}

export async function update(req: Request, res: Response, next: NextFunction) {
  try {
    const budget = await budgetService.updateBudget(req.user!.id, req.params.id as string, req.body);
    res.json(budget);
  } catch (err) {
    next(err);
  }
}

export async function remove(req: Request, res: Response, next: NextFunction) {
  try {
    await budgetService.deleteBudget(req.user!.id, req.params.id as string);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}
