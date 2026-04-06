import { Request, Response, NextFunction } from 'express';
import { parseCsvBuffer, mapCsvRows } from '../services/import.service';
import { prisma } from '../config/database';
import { AppError } from '../middleware/errorHandler';

export async function preview(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.file) throw new AppError(400, 'No file uploaded');
    const result = parseCsvBuffer(req.file.buffer);
    res.json({
      headers: result.headers,
      preview: result.rows.slice(0, 20),
      totalRows: result.rows.length,
    });
  } catch (err) {
    next(err);
  }
}

export async function confirm(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.file) throw new AppError(400, 'No file uploaded');
    const { mapping } = req.body;
    if (!mapping) throw new AppError(400, 'Column mapping required');

    const parsedMapping = typeof mapping === 'string' ? JSON.parse(mapping) : mapping;

    const category = await prisma.category.findFirst({
      where: { id: parsedMapping.categoryId, userId: req.user!.id },
    });
    if (!category) throw new AppError(404, 'Category not found');

    const { rows } = parseCsvBuffer(req.file.buffer);
    const mapped = mapCsvRows(rows, parsedMapping);

    const valid = mapped.filter((r) => !r._error);
    const skipped = mapped.filter((r) => r._error).length;

    if (valid.length > 0) {
      await prisma.transaction.createMany({
        data: valid.map(({ _rowIndex: _r, _error: _e, ...tx }) => ({
          ...tx,
          date: new Date(tx.date),
          userId: req.user!.id,
        })),
      });
    }

    res.json({ inserted: valid.length, skipped });
  } catch (err) {
    next(err);
  }
}
