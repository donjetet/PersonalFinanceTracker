import { Router } from 'express';
import * as ctrl from '../controllers/recurring.controller';
import { authenticate } from '../middleware/authenticate';
import { validate } from '../middleware/validate';
import { createRecurringSchema, updateRecurringSchema } from '../validators/recurring.validator';

const router = Router();
router.use(authenticate);

router.get('/', ctrl.list);
router.post('/', validate(createRecurringSchema), ctrl.create);
router.patch('/:id', validate(updateRecurringSchema), ctrl.update);
router.delete('/:id', ctrl.remove);

export default router;
