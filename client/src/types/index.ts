// All TypeScript types for the PSA application

export interface User {
  id: string;
  name: string;
  email: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export type MissionStatus = 'active' | 'completed' | 'archived';

export interface Mission {
  _id: string;
  title: string;
  vision: string;
  why: string;
  targetYear: number;
  status: MissionStatus;
  createdAt: string;
  updatedAt: string;
}

export type GoalStatus = 'active' | 'completed' | 'archived';

export interface Goal {
  _id: string;
  missionId: string | null;
  title: string;
  description: string;
  deadline: string | null;
  progress: number;
  status: GoalStatus;
  createdAt: string;
  updatedAt: string;
}

export type ProjectStatus = 'planning' | 'active' | 'completed' | 'archived';

export interface Project {
  _id: string;
  goalId: string | null;
  name: string;
  description: string;
  status: ProjectStatus;
  progress: number;
  createdAt: string;
  updatedAt: string;
}

export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';
export type TaskStatus = 'todo' | 'in_progress' | 'done';

export interface Task {
  _id: string;
  projectId: string | null;
  title: string;
  description: string;
  priority: TaskPriority;
  status: TaskStatus;
  deadline: string | null;
  estimatedTime: number | null;
  actualTime: number | null;
  tags: string[];
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export type HabitFrequency = 'daily' | 'weekly';

export interface Habit {
  _id: string;
  name: string;
  frequency: HabitFrequency;
  streak: number;
  longestStreak: number;
  completions: string[];
  createdAt: string;
  updatedAt: string;
}

export interface WeeklyReview {
  _id: string;
  weekStart: string;
  wentWell: string;
  didntGoWell: string;
  biggestAchievement: string;
  biggestDistraction: string;
  nextWeekPriorities: string;
  createdAt: string;
  updatedAt: string;
}

export interface AnalyticsSummary {
  totalTasks: number;
  completedTasks: number;
  completionRate: number;
  goalProgress: number;
  projectProgress: number;
  habitConsistency: { name: string; rate: number }[];
  weeklyData: { week: string; completed: number }[];
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}
