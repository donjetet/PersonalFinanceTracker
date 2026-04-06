import { Router } from 'express';
import * as ctrl from '../controllers/budget.controller';
import { authenticate } from '../middleware/authenticate';
import { validate } from '../middleware/validate';
import { createBudgetSchema, updateBudgetSchema } from '../validators/budget.validator';

const router = Router();
router.use(authenticate);

router.get('/', ctrl.list);
router.post('/', validate(createBudgetSchema), ctrl.create);
router.patch('/:id', validate(updateBudgetSchema), ctrl.update);
router.delete('/:id', ctrl.remove);

export default router;
