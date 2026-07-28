import { Router } from 'express';
import { getReviews, createReview, getReview, updateReview } from '../controllers/reviewsController';
import { protect } from '../middleware/auth';

const router = Router();
router.use(protect);

router.route('/').get(getReviews).post(createReview);
router.route('/:id').get(getReview).put(updateReview);

export default router;
