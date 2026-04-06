import { Router } from 'express';
import multer from 'multer';
import * as ctrl from '../controllers/import.controller';
import { authenticate } from '../middleware/authenticate';

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });
const router = Router();
router.use(authenticate);

router.post('/preview', upload.single('file'), ctrl.preview);
router.post('/confirm', upload.single('file'), ctrl.confirm);

export default router;
