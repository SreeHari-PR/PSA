import { Response } from 'express';
import Mission from '../models/Mission';
import { AuthRequest } from '../middleware/auth';

export async function getMissions(req: AuthRequest, res: Response): Promise<void> {
  const missions = await Mission.find({ userId: req.userId }).sort({ createdAt: -1 });
  res.json({ success: true, data: missions });
}

export async function createMission(req: AuthRequest, res: Response): Promise<void> {
  const { title, vision, why, targetYear, status } = req.body;
  if (!title || !targetYear) {
    res.status(400).json({ success: false, message: 'Title and targetYear are required' });
    return;
  }
  const mission = await Mission.create({ userId: req.userId, title, vision, why, targetYear, status });
  res.status(201).json({ success: true, data: mission });
}

export async function getMission(req: AuthRequest, res: Response): Promise<void> {
  const mission = await Mission.findOne({ _id: req.params.id, userId: req.userId });
  if (!mission) {
    res.status(404).json({ success: false, message: 'Mission not found' });
    return;
  }
  res.json({ success: true, data: mission });
}

export async function updateMission(req: AuthRequest, res: Response): Promise<void> {
  const mission = await Mission.findOneAndUpdate(
    { _id: req.params.id, userId: req.userId },
    req.body,
    { new: true, runValidators: true }
  );
  if (!mission) {
    res.status(404).json({ success: false, message: 'Mission not found' });
    return;
  }
  res.json({ success: true, data: mission });
}

export async function deleteMission(req: AuthRequest, res: Response): Promise<void> {
  const mission = await Mission.findOneAndDelete({ _id: req.params.id, userId: req.userId });
  if (!mission) {
    res.status(404).json({ success: false, message: 'Mission not found' });
    return;
  }
  res.json({ success: true, message: 'Mission deleted' });
}
