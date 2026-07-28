import { Response } from 'express';
import Task from '../models/Task';
import Goal from '../models/Goal';
import Project from '../models/Project';
import Habit from '../models/Habit';
import { AuthRequest } from '../middleware/auth';

export async function getSummary(req: AuthRequest, res: Response): Promise<void> {
  const userId = req.userId;

  const [tasks, goals, projects, habits] = await Promise.all([
    Task.find({ userId }),
    Goal.find({ userId }),
    Project.find({ userId }),
    Habit.find({ userId }),
  ]);

  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.status === 'done').length;
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const goalProgress = goals.length > 0
    ? Math.round(goals.reduce((sum, g) => sum + g.progress, 0) / goals.length)
    : 0;

  const projectProgress = projects.length > 0
    ? Math.round(projects.reduce((sum, p) => sum + p.progress, 0) / projects.length)
    : 0;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const habitConsistency = habits.map((h) => {
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      return d.getTime();
    });
    const completedDays = h.completions.filter((c) =>
      last7Days.includes(new Date(c).setHours(0, 0, 0, 0))
    ).length;
    return { name: h.name, rate: Math.round((completedDays / 7) * 100) };
  });

  // Weekly task counts for the past 7 weeks
  const weeklyData = Array.from({ length: 7 }, (_, i) => {
    const weekStart = new Date(today);
    weekStart.setDate(weekStart.getDate() - (6 - i) * 7);
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekEnd.getDate() + 7);
    const count = tasks.filter((t) => {
      const d = new Date(t.updatedAt as Date);
      return t.status === 'done' && d >= weekStart && d < weekEnd;
    }).length;
    return { week: `W${i + 1}`, completed: count };
  });

  res.json({
    success: true,
    data: {
      totalTasks,
      completedTasks,
      completionRate,
      goalProgress,
      projectProgress,
      habitConsistency,
      weeklyData,
    },
  });
}
