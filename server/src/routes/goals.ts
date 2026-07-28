import { Router } from 'express';
import { getGoals, createGoal, getGoal, updateGoal, deleteGoal } from '../controllers/goalsController';
import { protect } from '../middleware/auth';

const router = Router();
router.use(protect);

router.route('/').get(getGoals).post(createGoal);
router.route('/:id').get(getGoal).put(updateGoal).delete(deleteGoal);

export default router;
