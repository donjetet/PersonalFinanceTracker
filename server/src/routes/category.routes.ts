import { Router } from 'express';
import * as ctrl from '../controllers/category.controller';
import { authenticate } from '../middleware/authenticate';
import { validate } from '../middleware/validate';
import { createCategorySchema, updateCategorySchema } from '../validators/category.validator';

const router = Router();
router.use(authenticate);

router.get('/', ctrl.list);
router.post('/', validate(createCategorySchema), ctrl.create);
router.patch('/:id', validate(updateCategorySchema), ctrl.update);
router.delete('/:id', ctrl.remove);

export default router;
