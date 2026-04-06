import { Router } from 'express';
import * as ctrl from '../controllers/transaction.controller';
import { authenticate } from '../middleware/authenticate';
import { validate } from '../middleware/validate';
import {
  createTransactionSchema,
  updateTransactionSchema,
} from '../validators/transaction.validator';

const router = Router();
router.use(authenticate);

router.get('/', ctrl.list);
router.get('/:id', ctrl.get);
router.post('/', validate(createTransactionSchema), ctrl.create);
router.patch('/:id', validate(updateTransactionSchema), ctrl.update);
router.delete('/:id', ctrl.remove);

export default router;
