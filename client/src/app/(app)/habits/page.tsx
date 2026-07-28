'use client';

import { useState, useEffect } from 'react';
import { useHabits, useCreateHabit, useUpdateHabit, useDeleteHabit, useCompleteHabit } from '@/features/habits/useHabits';
import { Habit } from '@/types';
import { EmptyState } from '@/components/shared/EmptyState';
import { PageLoader } from '@/components/shared/LoadingSpinner';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion, AnimatePresence } from 'framer-motion';
import { Flame, Plus, Trash2, CheckCircle, Circle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { format, subDays, startOfDay } from 'date-fns';

const habitSchema = z.object({
  name: z.string().min(1, 'Required'),
  frequency: z.enum(['daily', 'weekly']),
});
type HabitForm = z.infer<typeof habitSchema>;

function HabitCompletionGrid({ completions }: { completions: string[] }) {
  const days = Array.from({ length: 28 }, (_, i) => subDays(new Date(), 27 - i));
  return (
    <div className="flex gap-1 flex-wrap">
      {days.map((day) => {
        const dayStr = format(day, 'yyyy-MM-dd');
        const done = completions.some((c) => format(new Date(c), 'yyyy-MM-dd') === dayStr);
        return (
          <div
            key={dayStr}
            title={format(day, 'MMM d')}
            className={cn('w-4 h-4 rounded-sm', done ? 'bg-emerald-500' : 'bg-white/8')}
          />
        );
      })}
    </div>
  );
}

function HabitDialog({ open, onOpenChange, habit }: { open: boolean; onOpenChange: (v: boolean) => void; habit?: Habit }) {
  const createHabit = useCreateHabit();
  const updateHabit = useUpdateHabit();
  const { register, handleSubmit, reset, setValue, watch, formState: { errors } } = useForm<HabitForm>({
    resolver: zodResolver(habitSchema),
    defaultValues: { frequency: 'daily' },
  });

  useEffect(() => {
    if (habit) reset({ name: habit.name, frequency: habit.frequency });
    else reset({ frequency: 'daily' });
  }, [habit, reset]);

  async function onSubmit(values: HabitForm) {
    if (habit) await updateHabit.mutateAsync({ id: habit._id, ...values });
    else await createHabit.mutateAsync(values);
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-[#1E293B] border-white/10 text-slate-200 max-w-md">
        <DialogHeader><DialogTitle className="text-white">{habit ? 'Edit Habit' : 'New Habit'}</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 mt-2">
          <div>
            <Label className="text-slate-300 text-sm">Habit Name</Label>
            <Input {...register('name')} placeholder="e.g. Morning run" className="mt-1 bg-white/5 border-white/10 text-white placeholder:text-slate-500" />
            {errors.name && <p className="text-xs text-red-400 mt-1">{errors.name.message}</p>}
          </div>
          <div>
            <Label className="text-slate-300 text-sm">Frequency</Label>
            <Select value={watch('frequency')} onValueChange={(v) => setValue('frequency', v as HabitForm['frequency'])}>
              <SelectTrigger className="mt-1 bg-white/5 border-white/10 text-slate-200"><SelectValue /></SelectTrigger>
              <SelectContent className="bg-[#1E293B] border-white/10 text-slate-200">
                <SelectItem value="daily">Daily</SelectItem>
                <SelectItem value="weekly">Weekly</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} className="flex-1 border-white/10 text-slate-300 hover:bg-white/5">Cancel</Button>
            <Button type="submit" disabled={createHabit.isPending || updateHabit.isPending} className="flex-1 gradient-primary hover:opacity-90 text-white">
              {createHabit.isPending || updateHabit.isPending ? 'Saving...' : habit ? 'Update' : 'Create'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default function HabitsPage() {
  const { data: habits = [], isLoading } = useHabits();
  const deleteHabit = useDeleteHabit();
  const completeHabit = useCompleteHabit();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Habit | undefined>();

  if (isLoading) return <PageLoader />;

  const todayStart = startOfDay(new Date()).getTime();

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Habits</h1>
          <p className="text-slate-400 text-sm mt-0.5">Build consistent daily practices</p>
        </div>
        <Button onClick={() => { setEditing(undefined); setDialogOpen(true); }} className="gradient-primary hover:opacity-90 text-white rounded-xl shadow-lg shadow-indigo-500/20">
          <Plus className="w-4 h-4 mr-2" /> New Habit
        </Button>
      </div>

      {habits.length === 0 ? (
        <EmptyState icon={Flame} title="No habits yet" description="Track your daily habits to build consistency." action={
          <Button onClick={() => setDialogOpen(true)} className="gradient-primary text-white rounded-xl"><Plus className="w-4 h-4 mr-1" /> New Habit</Button>
        } />
      ) : (
        <div className="space-y-4">
          <AnimatePresence>
            {habits.map((habit, i) => {
              const doneToday = habit.completions.some((c) => startOfDay(new Date(c)).getTime() === todayStart);
              return (
                <motion.div key={habit._id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }} exit={{ opacity: 0 }}>
                  <div className="glass glass-hover rounded-2xl p-5 group">
                    <div className="flex items-center gap-4">
                      <button
                        onClick={() => !doneToday && completeHabit.mutateAsync(habit._id)}
                        className={cn('w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 transition-all', doneToday ? 'bg-emerald-500/20 cursor-default' : 'bg-white/5 hover:bg-amber-500/15 cursor-pointer')}
                      >
                        {doneToday ? <CheckCircle className="w-6 h-6 text-emerald-400" /> : <Circle className="w-6 h-6 text-slate-400" />}
                      </button>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="text-base font-semibold text-white">{habit.name}</h3>
                          <Badge className="text-xs bg-white/5 text-slate-400 border-white/10 border">{habit.frequency}</Badge>
                          {doneToday && <Badge className="text-xs bg-emerald-500/15 text-emerald-400 border-emerald-500/20 border">Done today ✓</Badge>}
                        </div>
                        <div className="flex items-center gap-4 mb-3">
                          <span className="text-sm text-amber-400 font-semibold flex items-center gap-1"><Flame className="w-4 h-4" /> {habit.streak} day streak</span>
                          <span className="text-xs text-slate-500">Best: {habit.longestStreak} days</span>
                        </div>
                        <HabitCompletionGrid completions={habit.completions} />
                      </div>
                      <div className="flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                        <button onClick={() => deleteHabit.mutateAsync(habit._id)} className="text-slate-400 hover:text-red-400 transition-colors"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      <HabitDialog open={dialogOpen} onOpenChange={setDialogOpen} habit={editing} />
    </div>
  );
}
