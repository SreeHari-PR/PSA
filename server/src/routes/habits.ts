import { Router } from 'express';
import { getHabits, createHabit, updateHabit, deleteHabit, completeHabit } from '../controllers/habitsController';
import { protect } from '../middleware/auth';

const router = Router();
router.use(protect);

router.route('/').get(getHabits).post(createHabit);
router.route('/:id').put(updateHabit).delete(deleteHabit);
router.post('/:id/complete', completeHabit);

export default router;
