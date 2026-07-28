import { Response } from 'express';
import Task from '../models/Task';
import { AuthRequest } from '../middleware/auth';

export async function getTasks(req: AuthRequest, res: Response): Promise<void> {
  const filter: Record<string, unknown> = { userId: req.userId };
  if (req.query.projectId) filter.projectId = req.query.projectId;
  if (req.query.status) filter.status = req.query.status;
  if (req.query.priority) filter.priority = req.query.priority;

  const tasks = await Task.find(filter).sort({ createdAt: -1 });
  res.json({ success: true, data: tasks });
}

export async function createTask(req: AuthRequest, res: Response): Promise<void> {
  const { title, description, projectId, priority, status, deadline, estimatedTime, actualTime, tags, notes } = req.body;
  if (!title) {
    res.status(400).json({ success: false, message: 'Title is required' });
    return;
  }
  const task = await Task.create({
    userId: req.userId,
    title,
    description,
    projectId: projectId || null,
    priority,
    status,
    deadline,
    estimatedTime,
    actualTime,
    tags: tags || [],
    notes,
  });
  res.status(201).json({ success: true, data: task });
}

export async function getTask(req: AuthRequest, res: Response): Promise<void> {
  const task = await Task.findOne({ _id: req.params.id, userId: req.userId });
  if (!task) {
    res.status(404).json({ success: false, message: 'Task not found' });
    return;
  }
  res.json({ success: true, data: task });
}

export async function updateTask(req: AuthRequest, res: Response): Promise<void> {
  const task = await Task.findOneAndUpdate(
    { _id: req.params.id, userId: req.userId },
    req.body,
    { new: true, runValidators: true }
  );
  if (!task) {
    res.status(404).json({ success: false, message: 'Task not found' });
    return;
  }
  res.json({ success: true, data: task });
}

export async function deleteTask(req: AuthRequest, res: Response): Promise<void> {
  const task = await Task.findOneAndDelete({ _id: req.params.id, userId: req.userId });
  if (!task) {
    res.status(404).json({ success: false, message: 'Task not found' });
    return;
  }
  res.json({ success: true, message: 'Task deleted' });
}
