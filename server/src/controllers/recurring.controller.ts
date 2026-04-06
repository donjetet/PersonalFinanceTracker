import { Request, Response, NextFunction } from 'express';
import * as recService from '../services/recurring.service';

export async function list(req: Request, res: Response, next: NextFunction) {
  try {
    const rules = await recService.getRecurringRules(req.user!.id);
    res.json(rules);
  } catch (err) {
    next(err);
  }
}

export async function create(req: Request, res: Response, next: NextFunction) {
  try {
    const rule = await recService.createRecurringRule(req.user!.id, req.body);
    res.status(201).json(rule);
  } catch (err) {
    next(err);
  }
}

export async function update(req: Request, res: Response, next: NextFunction) {
  try {
    const rule = await recService.updateRecurringRule(req.user!.id, req.params.id as string, req.body);
    res.json(rule);
  } catch (err) {
    next(err);
  }
}

export async function remove(req: Request, res: Response, next: NextFunction) {
  try {
    await recService.deleteRecurringRule(req.user!.id, req.params.id as string);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}
