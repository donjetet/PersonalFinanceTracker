import { Router } from 'express';
import authRoutes from './auth.routes';
import transactionRoutes from './transaction.routes';
import categoryRoutes from './category.routes';
import budgetRoutes from './budget.routes';
import recurringRoutes from './recurring.routes';
import analyticsRoutes from './analytics.routes';
import importRoutes from './import.routes';
import jobRoutes from './jobs.routes';

const router = Router();

router.use('/auth', authRoutes);
router.use('/transactions', transactionRoutes);
router.use('/categories', categoryRoutes);
router.use('/budgets', budgetRoutes);
router.use('/recurring', recurringRoutes);
router.use('/analytics', analyticsRoutes);
router.use('/import', importRoutes);
router.use('/jobs', jobRoutes);

export default router;
