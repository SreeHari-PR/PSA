import { Response } from 'express';
import Project from '../models/Project';
import { AuthRequest } from '../middleware/auth';

export async function getProjects(req: AuthRequest, res: Response): Promise<void> {
  const filter: Record<string, unknown> = { userId: req.userId };
  if (req.query.goalId) filter.goalId = req.query.goalId;
  const projects = await Project.find(filter).sort({ createdAt: -1 });
  res.json({ success: true, data: projects });
}

export async function createProject(req: AuthRequest, res: Response): Promise<void> {
  const { name, description, goalId, status, progress } = req.body;
  if (!name) {
    res.status(400).json({ success: false, message: 'Name is required' });
    return;
  }
  const project = await Project.create({ userId: req.userId, name, description, goalId: goalId || null, status, progress });
  res.status(201).json({ success: true, data: project });
}

export async function getProject(req: AuthRequest, res: Response): Promise<void> {
  const project = await Project.findOne({ _id: req.params.id, userId: req.userId });
  if (!project) {
    res.status(404).json({ success: false, message: 'Project not found' });
    return;
  }
  res.json({ success: true, data: project });
}

export async function updateProject(req: AuthRequest, res: Response): Promise<void> {
  const project = await Project.findOneAndUpdate(
    { _id: req.params.id, userId: req.userId },
    req.body,
    { new: true, runValidators: true }
  );
  if (!project) {
    res.status(404).json({ success: false, message: 'Project not found' });
    return;
  }
  res.json({ success: true, data: project });
}

export async function deleteProject(req: AuthRequest, res: Response): Promise<void> {
  const project = await Project.findOneAndDelete({ _id: req.params.id, userId: req.userId });
  if (!project) {
    res.status(404).json({ success: false, message: 'Project not found' });
    return;
  }
  res.json({ success: true, message: 'Project deleted' });
}
