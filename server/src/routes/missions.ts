import { Router } from 'express';
import { getMissions, createMission, getMission, updateMission, deleteMission } from '../controllers/missionsController';
import { protect } from '../middleware/auth';

const router = Router();
router.use(protect);

router.route('/').get(getMissions).post(createMission);
router.route('/:id').get(getMission).put(updateMission).delete(deleteMission);

export default router;
