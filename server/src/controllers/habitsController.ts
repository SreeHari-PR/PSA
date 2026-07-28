import { Response } from 'express';
import Habit from '../models/Habit';
import { AuthRequest } from '../middleware/auth';
import { startOfDay } from '../utils/date';

export async function getHabits(req: AuthRequest, res: Response): Promise<void> {
  const habits = await Habit.find({ userId: req.userId }).sort({ createdAt: -1 });
  res.json({ success: true, data: habits });
}

export async function createHabit(req: AuthRequest, res: Response): Promise<void> {
  const { name, frequency } = req.body;
  if (!name) {
    res.status(400).json({ success: false, message: 'Name is required' });
    return;
  }
  const habit = await Habit.create({ userId: req.userId, name, frequency });
  res.status(201).json({ success: true, data: habit });
}

export async function updateHabit(req: AuthRequest, res: Response): Promise<void> {
  const habit = await Habit.findOneAndUpdate(
    { _id: req.params.id, userId: req.userId },
    req.body,
    { new: true, runValidators: true }
  );
  if (!habit) {
    res.status(404).json({ success: false, message: 'Habit not found' });
    return;
  }
  res.json({ success: true, data: habit });
}

export async function deleteHabit(req: AuthRequest, res: Response): Promise<void> {
  const habit = await Habit.findOneAndDelete({ _id: req.params.id, userId: req.userId });
  if (!habit) {
    res.status(404).json({ success: false, message: 'Habit not found' });
    return;
  }
  res.json({ success: true, message: 'Habit deleted' });
}

export async function completeHabit(req: AuthRequest, res: Response): Promise<void> {
  const habit = await Habit.findOne({ _id: req.params.id, userId: req.userId });
  if (!habit) {
    res.status(404).json({ success: false, message: 'Habit not found' });
    return;
  }

  const today = startOfDay(new Date());
  const alreadyDone = habit.completions.some(
    (d) => startOfDay(d).getTime() === today.getTime()
  );

  if (!alreadyDone) {
    habit.completions.push(today);
    habit.streak += 1;
    if (habit.streak > habit.longestStreak) habit.longestStreak = habit.streak;
    await habit.save();
  }

  res.json({ success: true, data: habit });
}
