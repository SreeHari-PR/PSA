import { Router } from 'express';
import { getSummary } from '../controllers/analyticsController';
import { protect } from '../middleware/auth';

const router = Router();
router.use(protect);
router.get('/summary', getSummary);

export default router;
