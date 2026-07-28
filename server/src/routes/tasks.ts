import { Router } from 'express';
import { getTasks, createTask, getTask, updateTask, deleteTask } from '../controllers/tasksController';
import { protect } from '../middleware/auth';

const router = Router();
router.use(protect);

router.route('/').get(getTasks).post(createTask);
router.route('/:id').get(getTask).put(updateTask).delete(deleteTask);

export default router;
