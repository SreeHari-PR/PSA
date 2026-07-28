'use client';

import { useTasks } from '@/features/tasks/useTasks';
import { useGoals } from '@/features/goals/useGoals';
import { useHabits } from '@/features/habits/useHabits';
import { useAuth } from '@/features/auth/AuthProvider';
import { useCreateTask } from '@/features/tasks/useTasks';
import { getGreeting, formatDate, isTodayDate, isOverdue } from '@/utils/dateHelpers';
import { motion } from 'framer-motion';
import { CheckSquare, Target, Flame, TrendingUp, Plus, Calendar, Clock } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useState } from 'react';
import { TaskFormDialog } from '@/components/tasks/TaskFormDialog';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';

const priorityColors: Record<string, string> = {
  urgent: 'bg-red-500/15 text-red-400 border-red-500/20',
  high: 'bg-amber-500/15 text-amber-400 border-amber-500/20',
  medium: 'bg-cyan-500/15 text-cyan-400 border-cyan-500/20',
  low: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/20',
};

const cardVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.07, duration: 0.3 } }),
};

export default function DashboardPage() {
  const { user } = useAuth();
  const { data: tasks = [] } = useTasks();
  const { data: goals = [] } = useGoals();
  const { data: habits = [] } = useHabits();
  const [taskDialogOpen, setTaskDialogOpen] = useState(false);

  const today = format(new Date(), 'yyyy-MM-dd');
  const todayTasks = tasks.filter((t) => isTodayDate(t.deadline));
  const overdueTasks = tasks.filter((t) => isOverdue(t.deadline) && t.status !== 'done');
  const completedToday = tasks.filter((t) => t.status === 'done' && isTodayDate(t.updatedAt));
  const upcomingDeadlines = tasks
    .filter((t) => t.deadline && t.status !== 'done' && !isOverdue(t.deadline) && !isTodayDate(t.deadline))
    .sort((a, b) => new Date(a.deadline!).getTime() - new Date(b.deadline!).getTime())
    .slice(0, 5);

  const activeGoals = goals.filter((g) => g.status === 'active');
  const avgGoalProgress = activeGoals.length
    ? Math.round(activeGoals.reduce((sum, g) => sum + g.progress, 0) / activeGoals.length)
    : 0;

  const todayHabits = habits.filter((h) => {
    const todayStart = new Date(); todayStart.setHours(0, 0, 0, 0);
    return !h.completions.some((c) => new Date(c).setHours(0, 0, 0, 0) === todayStart.getTime());
  });

  const completionRate = tasks.length
    ? Math.round((tasks.filter((t) => t.status === 'done').length / tasks.length) * 100)
    : 0;

  const statCards = [
    { label: "Today's Tasks", value: todayTasks.length, icon: CheckSquare, color: 'text-indigo-400', bg: 'bg-indigo-500/10' },
    { label: 'Active Goals', value: activeGoals.length, icon: Target, color: 'text-cyan-400', bg: 'bg-cyan-500/10' },
    { label: 'Habits Today', value: todayHabits.length, icon: Flame, color: 'text-amber-400', bg: 'bg-amber-500/10', suffix: 'remaining' },
    { label: 'Completion Rate', value: completionRate, icon: TrendingUp, color: 'text-emerald-400', bg: 'bg-emerald-500/10', suffix: '%' },
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {/* Greeting */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl font-bold text-white">
          {getGreeting()}, <span className="text-gradient">{user?.name?.split(' ')[0]}</span> 👋
        </h1>
        <p className="text-slate-400 mt-1">{format(new Date(), 'EEEE, MMMM d, yyyy')}</p>
      </motion.div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat, i) => (
          <motion.div key={stat.label} custom={i} variants={cardVariants} initial="hidden" animate="visible">
            <div className="glass glass-hover rounded-2xl p-5">
              <div className="flex items-center justify-between mb-3">
                <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center', stat.bg)}>
                  <stat.icon className={cn('w-5 h-5', stat.color)} />
                </div>
              </div>
              <p className="text-2xl font-bold text-white">
                {stat.value}{stat.suffix}
              </p>
              <p className="text-sm text-slate-400 mt-0.5">{stat.label}</p>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Today's Tasks */}
        <motion.div custom={4} variants={cardVariants} initial="hidden" animate="visible" className="lg:col-span-2">
          <div className="glass rounded-2xl p-6 h-full">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-semibold text-white">Today&apos;s Tasks</h2>
              <Button
                size="sm"
                onClick={() => setTaskDialogOpen(true)}
                className="gradient-primary hover:opacity-90 text-white text-xs rounded-lg h-8 px-3"
              >
                <Plus className="w-3.5 h-3.5 mr-1" /> Quick Add
              </Button>
            </div>

            {overdueTasks.length > 0 && (
              <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/20">
                <p className="text-xs font-semibold text-red-400 mb-1">⚠️ {overdueTasks.length} overdue task(s)</p>
                {overdueTasks.slice(0, 2).map((t) => (
                  <p key={t._id} className="text-xs text-slate-400 truncate">• {t.title}</p>
                ))}
              </div>
            )}

            {todayTasks.length === 0 ? (
              <div className="text-center py-8 text-slate-500">
                <CheckSquare className="w-10 h-10 mx-auto mb-2 opacity-30" />
                <p className="text-sm">No tasks scheduled for today</p>
              </div>
            ) : (
              <div className="space-y-2">
                {todayTasks.map((task) => (
                  <div key={task._id} className={cn('flex items-center gap-3 p-3 rounded-xl bg-white/3 border border-white/5 hover:bg-white/5 transition-colors', task.status === 'done' && 'opacity-50')}>
                    <div className={cn('w-2 h-2 rounded-full flex-shrink-0', task.status === 'done' ? 'bg-emerald-400' : 'bg-slate-600')} />
                    <span className={cn('flex-1 text-sm text-slate-200 truncate', task.status === 'done' && 'line-through text-slate-500')}>
                      {task.title}
                    </span>
                    <Badge className={cn('text-xs border', priorityColors[task.priority])}>
                      {task.priority}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </div>
        </motion.div>

        {/* Goal Progress */}
        <motion.div custom={5} variants={cardVariants} initial="hidden" animate="visible">
          <div className="glass rounded-2xl p-6 h-full">
            <h2 className="text-lg font-semibold text-white mb-5">Goal Progress</h2>
            {activeGoals.length === 0 ? (
              <div className="text-center py-8 text-slate-500">
                <Target className="w-10 h-10 mx-auto mb-2 opacity-30" />
                <p className="text-sm">No active goals</p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="text-center mb-4">
                  <span className="text-4xl font-bold text-white">{avgGoalProgress}%</span>
                  <p className="text-xs text-slate-400 mt-1">Average progress</p>
                </div>
                {activeGoals.slice(0, 4).map((goal) => (
                  <div key={goal._id}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-slate-300 truncate flex-1 mr-2">{goal.title}</span>
                      <span className="text-slate-400 flex-shrink-0">{goal.progress}%</span>
                    </div>
                    <Progress value={goal.progress} className="h-1.5 bg-white/5" />
                  </div>
                ))}
              </div>
            )}
          </div>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upcoming Deadlines */}
        <motion.div custom={6} variants={cardVariants} initial="hidden" animate="visible">
          <div className="glass rounded-2xl p-6">
            <h2 className="text-lg font-semibold text-white mb-5 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-indigo-400" /> Upcoming Deadlines
            </h2>
            {upcomingDeadlines.length === 0 ? (
              <p className="text-sm text-slate-500 py-4 text-center">No upcoming deadlines 🎉</p>
            ) : (
              <div className="space-y-3">
                {upcomingDeadlines.map((task) => (
                  <div key={task._id} className="flex items-center gap-3 p-3 rounded-xl bg-white/3 border border-white/5">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-slate-200 truncate">{task.title}</p>
                      <p className="text-xs text-slate-500 mt-0.5">{formatDate(task.deadline)}</p>
                    </div>
                    <Badge className={cn('text-xs border flex-shrink-0', priorityColors[task.priority])}>
                      {task.priority}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </div>
        </motion.div>

        {/* Habits Today */}
        <motion.div custom={7} variants={cardVariants} initial="hidden" animate="visible">
          <div className="glass rounded-2xl p-6">
            <h2 className="text-lg font-semibold text-white mb-5 flex items-center gap-2">
              <Flame className="w-5 h-5 text-amber-400" /> Habits
            </h2>
            {habits.length === 0 ? (
              <p className="text-sm text-slate-500 py-4 text-center">No habits tracked yet</p>
            ) : (
              <div className="space-y-3">
                {habits.slice(0, 5).map((habit) => {
                  const todayStart = new Date(); todayStart.setHours(0, 0, 0, 0);
                  const doneToday = habit.completions.some((c) => new Date(c).setHours(0, 0, 0, 0) === todayStart.getTime());
                  return (
                    <div key={habit._id} className="flex items-center gap-3 p-3 rounded-xl bg-white/3 border border-white/5">
                      <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0', doneToday ? 'bg-emerald-500/20' : 'bg-white/5')}>
                        <Flame className={cn('w-4 h-4', doneToday ? 'text-emerald-400' : 'text-slate-500')} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-slate-200 truncate">{habit.name}</p>
                        <p className="text-xs text-slate-500">🔥 {habit.streak} day streak</p>
                      </div>
                      {doneToday && <Badge className="text-xs bg-emerald-500/15 text-emerald-400 border-emerald-500/20 border">Done</Badge>}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </motion.div>
      </div>

      <TaskFormDialog open={taskDialogOpen} onOpenChange={setTaskDialogOpen} />
    </div>
  );
}
