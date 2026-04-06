import { Router } from 'express';
import * as ctrl from '../controllers/analytics.controller';
import { authenticate } from '../middleware/authenticate';

const router = Router();
router.use(authenticate);

router.get('/summary', ctrl.summary);
router.get('/spending-trend', ctrl.spendingTrend);
router.get('/category-breakdown', ctrl.categoryBreakdown);
router.get('/budget-status', ctrl.budgetStatus);

export default router;
