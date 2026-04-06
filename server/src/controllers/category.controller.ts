import { Request, Response, NextFunction } from 'express';
import * as catService from '../services/category.service';

export async function list(req: Request, res: Response, next: NextFunction) {
  try {
    const cats = await catService.getCategories(req.user!.id);
    res.json(cats);
  } catch (err) {
    next(err);
  }
}

export async function create(req: Request, res: Response, next: NextFunction) {
  try {
    const cat = await catService.createCategory(req.user!.id, req.body);
    res.status(201).json(cat);
  } catch (err) {
    next(err);
  }
}

export async function update(req: Request, res: Response, next: NextFunction) {
  try {
    const cat = await catService.updateCategory(req.user!.id, req.params.id as string, req.body);
    res.json(cat);
  } catch (err) {
    next(err);
  }
}

export async function remove(req: Request, res: Response, next: NextFunction) {
  try {
    await catService.deleteCategory(req.user!.id, req.params.id as string);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}
