import { Request, Response, NextFunction } from 'express';
import * as txService from '../services/transaction.service';
import { transactionFiltersSchema } from '../validators/transaction.validator';
import { prisma } from '../config/database';

export async function list(req: Request, res: Response, next: NextFunction) {
  try {
    const filters = transactionFiltersSchema.parse(req.query);
    const result = await txService.getTransactions(req.user!.id, filters);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function get(req: Request, res: Response, next: NextFunction) {
  try {
    const tx = await txService.getTransaction(req.user!.id, req.params.id as string as string);
    res.json(tx);
  } catch (err) {
    next(err);
  }
}

export async function create(req: Request, res: Response, next: NextFunction) {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.id },
      select: { email: true, name: true, emailAlerts: true },
    });
    const tx = await txService.createTransaction(req.user!.id, req.body, user ?? undefined);
    res.status(201).json(tx);
  } catch (err) {
    next(err);
  }
}

export async function update(req: Request, res: Response, next: NextFunction) {
  try {
    const tx = await txService.updateTransaction(req.user!.id, req.params.id as string, req.body);
    res.json(tx);
  } catch (err) {
    next(err);
  }
}

export async function remove(req: Request, res: Response, next: NextFunction) {
  try {
    await txService.deleteTransaction(req.user!.id, req.params.id as string);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}
