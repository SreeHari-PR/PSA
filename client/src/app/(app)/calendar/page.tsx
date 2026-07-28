'use client';

import { useState, useMemo } from 'react';
import { useTasks } from '@/features/tasks/useTasks';
import { useUpdateTask } from '@/features/tasks/useTasks';
import { Task } from '@/types';
import { PageLoader } from '@/components/shared/LoadingSpinner';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { TaskFormDialog } from '@/components/tasks/TaskFormDialog';
import {
  format, startOfMonth, endOfMonth, startOfWeek, endOfWeek,
  eachDayOfInterval, addMonths, subMonths, addWeeks, subWeeks,
  isSameDay, isSameMonth, isToday, parseISO, addDays
} from 'date-fns';
import { cn } from '@/lib/utils';

const priorityColors: Record<string, string> = {
  urgent: 'bg-red-500/80',
  high: 'bg-amber-500/80',
  medium: 'bg-indigo-500/80',
  low: 'bg-emerald-500/80',
};

function MonthView({ tasks, currentDate, onDayClick }: { tasks: Task[]; currentDate: Date; onDayClick: (d: Date) => void }) {
  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const calStart = startOfWeek(monthStart, { weekStartsOn: 1 });
  const calEnd = endOfWeek(monthEnd, { weekStartsOn: 1 });
  const days = eachDayOfInterval({ start: calStart, end: calEnd });
  const weekDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  function getTasksForDay(day: Date) {
    return tasks.filter((t) => t.deadline && isSameDay(parseISO(t.deadline), day));
  }

  return (
    <div>
      <div className="grid grid-cols-7 gap-px mb-1">
        {weekDays.map((d) => (
          <div key={d} className="text-xs text-slate-500 text-center py-2 font-medium">{d}</div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-px bg-white/5 rounded-2xl overflow-hidden">
        {days.map((day) => {
          const dayTasks = getTasksForDay(day);
          const isCurrentMonth = isSameMonth(day, currentDate);
          const isCurrentDay = isToday(day);
          return (
            <div
              key={day.toISOString()}
              onClick={() => onDayClick(day)}
              className={cn('min-h-24 p-2 bg-[#0F172A] cursor-pointer transition-colors hover:bg-white/4', !isCurrentMonth && 'opacity-30')}
            >
              <span className={cn('text-xs font-medium w-6 h-6 flex items-center justify-center rounded-full mb-1', isCurrentDay ? 'bg-indigo-500 text-white' : 'text-slate-400')}>
                {format(day, 'd')}
              </span>
              <div className="space-y-0.5">
                {dayTasks.slice(0, 3).map((t) => (
                  <div key={t._id} className={cn('text-xs px-1.5 py-0.5 rounded text-white truncate', priorityColors[t.priority])}>
                    {t.title}
                  </div>
                ))}
                {dayTasks.length > 3 && <div className="text-xs text-slate-500">+{dayTasks.length - 3} more</div>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function WeekView({ tasks, currentDate, onDayClick }: { tasks: Task[]; currentDate: Date; onDayClick: (d: Date) => void }) {
  const weekStart = startOfWeek(currentDate, { weekStartsOn: 1 });
  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  function getTasksForDay(day: Date) {
    return tasks.filter((t) => t.deadline && isSameDay(parseISO(t.deadline), day));
  }

  return (
    <div className="grid grid-cols-7 gap-3">
      {days.map((day) => {
        const dayTasks = getTasksForDay(day);
        const isCurrentDay = isToday(day);
        return (
          <div key={day.toISOString()} onClick={() => onDayClick(day)} className="glass rounded-xl p-3 min-h-40 cursor-pointer hover:bg-white/6 transition-colors">
            <div className={cn('text-xs font-semibold mb-1 w-7 h-7 flex items-center justify-center rounded-full', isCurrentDay ? 'bg-indigo-500 text-white' : 'text-slate-400')}>
              {format(day, 'd')}
            </div>
            <p className="text-xs text-slate-500 mb-2">{format(day, 'EEE')}</p>
            <div className="space-y-1">
              {dayTasks.map((t) => (
                <div key={t._id} className={cn('text-xs px-1.5 py-0.5 rounded text-white truncate', priorityColors[t.priority])}>
                  {t.title}
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function CalendarPage() {
  const { data: tasks = [], isLoading } = useTasks();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [view, setView] = useState<'month' | 'week'>('month');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>();

  if (isLoading) return <PageLoader />;

  function handlePrev() {
    if (view === 'month') setCurrentDate(subMonths(currentDate, 1));
    else setCurrentDate(subWeeks(currentDate, 1));
  }

  function handleNext() {
    if (view === 'month') setCurrentDate(addMonths(currentDate, 1));
    else setCurrentDate(addWeeks(currentDate, 1));
  }

  function handleDayClick(day: Date) {
    setSelectedDate(day);
    setDialogOpen(true);
  }

  const title = view === 'month' ? format(currentDate, 'MMMM yyyy') : `Week of ${format(startOfWeek(currentDate, { weekStartsOn: 1 }), 'MMM d, yyyy')}`;

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Calendar</h1>
          <p className="text-slate-400 text-sm mt-0.5">Tasks with deadlines appear here</p>
        </div>
        <Button onClick={() => { setSelectedDate(new Date()); setDialogOpen(true); }} className="gradient-primary hover:opacity-90 text-white rounded-xl">
          <Plus className="w-4 h-4 mr-2" /> New Task
        </Button>
      </div>

      {/* Controls */}
      <div className="glass rounded-2xl p-4 flex items-center justify-between">
        <button onClick={handlePrev} className="p-2 rounded-xl hover:bg-white/5 text-slate-400 hover:text-white transition-colors"><ChevronLeft className="w-5 h-5" /></button>
        <div className="flex items-center gap-4">
          <h2 className="text-white font-semibold">{title}</h2>
          <Button variant="outline" size="sm" onClick={() => setCurrentDate(new Date())} className="border-white/10 text-slate-300 hover:bg-white/5 text-xs h-7">Today</Button>
        </div>
        <div className="flex items-center gap-2">
          <Tabs value={view} onValueChange={(v) => setView(v as 'month' | 'week')}>
            <TabsList className="bg-white/5 border border-white/10 h-8">
              <TabsTrigger value="month" className="text-xs h-6 data-[state=active]:bg-indigo-500/20 data-[state=active]:text-indigo-300 text-slate-400">Month</TabsTrigger>
              <TabsTrigger value="week" className="text-xs h-6 data-[state=active]:bg-indigo-500/20 data-[state=active]:text-indigo-300 text-slate-400">Week</TabsTrigger>
            </TabsList>
          </Tabs>
          <button onClick={handleNext} className="p-2 rounded-xl hover:bg-white/5 text-slate-400 hover:text-white transition-colors"><ChevronRight className="w-5 h-5" /></button>
        </div>
      </div>

      {/* Priority Legend */}
      <div className="flex items-center gap-4 flex-wrap">
        {Object.entries(priorityColors).map(([priority, color]) => (
          <div key={priority} className="flex items-center gap-1.5 text-xs text-slate-400">
            <div className={cn('w-3 h-3 rounded', color)} />
            <span className="capitalize">{priority}</span>
          </div>
        ))}
      </div>

      {/* Calendar Views */}
      <motion.div key={`${view}-${format(currentDate, 'yyyy-MM')}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }}>
        {view === 'month' ? (
          <MonthView tasks={tasks} currentDate={currentDate} onDayClick={handleDayClick} />
        ) : (
          <WeekView tasks={tasks} currentDate={currentDate} onDayClick={handleDayClick} />
        )}
      </motion.div>

      <TaskFormDialog open={dialogOpen} onOpenChange={setDialogOpen} />
    </div>
  );
}
