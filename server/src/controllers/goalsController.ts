import { Response } from 'express';
import Goal from '../models/Goal';
import { AuthRequest } from '../middleware/auth';

export async function getGoals(req: AuthRequest, res: Response): Promise<void> {
  const filter: Record<string, unknown> = { userId: req.userId };
  if (req.query.missionId) filter.missionId = req.query.missionId;
  const goals = await Goal.find(filter).sort({ createdAt: -1 });
  res.json({ success: true, data: goals });
}

export async function createGoal(req: AuthRequest, res: Response): Promise<void> {
  const { title, description, missionId, deadline, progress, status } = req.body;
  if (!title) {
    res.status(400).json({ success: false, message: 'Title is required' });
    return;
  }
  const goal = await Goal.create({ userId: req.userId, title, description, missionId: missionId || null, deadline, progress, status });
  res.status(201).json({ success: true, data: goal });
}

export async function getGoal(req: AuthRequest, res: Response): Promise<void> {
  const goal = await Goal.findOne({ _id: req.params.id, userId: req.userId });
  if (!goal) {
    res.status(404).json({ success: false, message: 'Goal not found' });
    return;
  }
  res.json({ success: true, data: goal });
}

export async function updateGoal(req: AuthRequest, res: Response): Promise<void> {
  const goal = await Goal.findOneAndUpdate(
    { _id: req.params.id, userId: req.userId },
    req.body,
    { new: true, runValidators: true }
  );
  if (!goal) {
    res.status(404).json({ success: false, message: 'Goal not found' });
    return;
  }
  res.json({ success: true, data: goal });
}

export async function deleteGoal(req: AuthRequest, res: Response): Promise<void> {
  const goal = await Goal.findOneAndDelete({ _id: req.params.id, userId: req.userId });
  if (!goal) {
    res.status(404).json({ success: false, message: 'Goal not found' });
    return;
  }
  res.json({ success: true, message: 'Goal deleted' });
}
