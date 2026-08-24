import { Router } from 'express';
import multer from 'multer';
import * as ctrl from '../controllers/import.controller';
import { authenticate } from '../middleware/authenticate';

// 4MB, kept under Vercel's 4.5MB request body cap so oversized uploads fail
// with our own 413 instead of an opaque platform error.
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 4 * 1024 * 1024 } });
const router = Router();
router.use(authenticate);

router.post('/preview', upload.single('file'), ctrl.preview);
router.post('/confirm', upload.single('file'), ctrl.confirm);

export default router;
