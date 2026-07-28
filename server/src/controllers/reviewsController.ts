import { Response } from 'express';
import WeeklyReview from '../models/WeeklyReview';
import { AuthRequest } from '../middleware/auth';

export async function getReviews(req: AuthRequest, res: Response): Promise<void> {
  const reviews = await WeeklyReview.find({ userId: req.userId }).sort({ weekStart: -1 });
  res.json({ success: true, data: reviews });
}

export async function createReview(req: AuthRequest, res: Response): Promise<void> {
  const { weekStart, wentWell, didntGoWell, biggestAchievement, biggestDistraction, nextWeekPriorities } = req.body;
  if (!weekStart) {
    res.status(400).json({ success: false, message: 'weekStart is required' });
    return;
  }
  const review = await WeeklyReview.create({
    userId: req.userId,
    weekStart,
    wentWell,
    didntGoWell,
    biggestAchievement,
    biggestDistraction,
    nextWeekPriorities,
  });
  res.status(201).json({ success: true, data: review });
}

export async function getReview(req: AuthRequest, res: Response): Promise<void> {
  const review = await WeeklyReview.findOne({ _id: req.params.id, userId: req.userId });
  if (!review) {
    res.status(404).json({ success: false, message: 'Review not found' });
    return;
  }
  res.json({ success: true, data: review });
}

export async function updateReview(req: AuthRequest, res: Response): Promise<void> {
  const review = await WeeklyReview.findOneAndUpdate(
    { _id: req.params.id, userId: req.userId },
    req.body,
    { new: true }
  );
  if (!review) {
    res.status(404).json({ success: false, message: 'Review not found' });
    return;
  }
  res.json({ success: true, data: review });
}
