'use client';

import { useState, useEffect } from 'react';
import { useGoals, useCreateGoal, useUpdateGoal, useDeleteGoal } from '@/features/goals/useGoals';
import { useMissions } from '@/features/missions/useMissions';
import { Goal } from '@/types';
import { EmptyState } from '@/components/shared/EmptyState';
import { PageLoader } from '@/components/shared/LoadingSpinner';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion, AnimatePresence } from 'framer-motion';
import { TrendingUp, Plus, Trash2, Pencil } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatDate } from '@/utils/dateHelpers';

const goalSchema = z.object({
  title: z.string().min(1, 'Required'),
  description: z.string().optional(),
  missionId: z.string().optional(),
  deadline: z.string().optional(),
  progress: z.string().optional(),
  status: z.enum(['active', 'completed', 'archived']),
});
type GoalForm = z.infer<typeof goalSchema>;

const statusColors: Record<string, string> = {
  active: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/20',
  completed: 'bg-indigo-500/15 text-indigo-400 border-indigo-500/20',
  archived: 'bg-slate-500/15 text-slate-400 border-slate-500/20',
};

function GoalDialog({ open, onOpenChange, goal }: { open: boolean; onOpenChange: (v: boolean) => void; goal?: Goal }) {
  const createGoal = useCreateGoal();
  const updateGoal = useUpdateGoal();
  const { data: missions = [] } = useMissions();
  const { register, handleSubmit, reset, setValue, watch, formState: { errors } } = useForm<GoalForm>({
    resolver: zodResolver(goalSchema),
    defaultValues: { status: 'active' },
  });

  useEffect(() => {
    if (goal) {
      reset({
        title: goal.title, description: goal.description, missionId: goal.missionId ?? '',
        deadline: goal.deadline ? goal.deadline.slice(0, 10) : '', progress: String(goal.progress), status: goal.status,
      });
    } else reset({ status: 'active' });
  }, [goal, reset]);

  async function onSubmit(values: GoalForm) {
    const payload = { ...values, progress: Number(values.progress ?? 0), missionId: values.missionId || null };
    if (goal) await updateGoal.mutateAsync({ id: goal._id, ...payload });
    else await createGoal.mutateAsync(payload);
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-[#1E293B] border-white/10 text-slate-200 max-w-lg">
        <DialogHeader><DialogTitle className="text-white">{goal ? 'Edit Goal' : 'New Goal'}</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 mt-2">
          <div>
            <Label className="text-slate-300 text-sm">Title</Label>
            <Input {...register('title')} placeholder="Goal title" className="mt-1 bg-white/5 border-white/10 text-white placeholder:text-slate-500" />
            {errors.title && <p className="text-xs text-red-400 mt-1">{errors.title.message}</p>}
          </div>
          <div>
            <Label className="text-slate-300 text-sm">Description</Label>
            <Textarea {...register('description')} placeholder="What does achieving this look like?" className="mt-1 bg-white/5 border-white/10 text-white placeholder:text-slate-500 resize-none" rows={2} />
          </div>
          {missions.length > 0 && (
            <div>
              <Label className="text-slate-300 text-sm">Mission</Label>
              <Select value={watch('missionId') || ''} onValueChange={(v) => setValue('missionId', v as any)}>
                <SelectTrigger className="mt-1 bg-white/5 border-white/10 text-slate-200"><SelectValue placeholder="No mission" /></SelectTrigger>
                <SelectContent className="bg-[#1E293B] border-white/10 text-slate-200">
                  <SelectItem value="">No mission</SelectItem>
                  {missions.map((m) => <SelectItem key={m._id} value={m._id}>{m.title}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          )}
          <div className="grid grid-cols-3 gap-3">
            <div>
              <Label className="text-slate-300 text-sm">Deadline</Label>
              <Input type="date" {...register('deadline')} className="mt-1 bg-white/5 border-white/10 text-white" />
            </div>
            <div>
              <Label className="text-slate-300 text-sm">Progress %</Label>
              <Input type="number" min={0} max={100} {...register('progress')} placeholder="0" className="mt-1 bg-white/5 border-white/10 text-white" />
            </div>
            <div>
              <Label className="text-slate-300 text-sm">Status</Label>
              <Select value={watch('status')} onValueChange={(v) => setValue('status', v as GoalForm['status'])}>
                <SelectTrigger className="mt-1 bg-white/5 border-white/10 text-slate-200"><SelectValue /></SelectTrigger>
                <SelectContent className="bg-[#1E293B] border-white/10 text-slate-200">
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="archived">Archived</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} className="flex-1 border-white/10 text-slate-300 hover:bg-white/5">Cancel</Button>
            <Button type="submit" disabled={createGoal.isPending || updateGoal.isPending} className="flex-1 gradient-primary hover:opacity-90 text-white">
              {createGoal.isPending || updateGoal.isPending ? 'Saving...' : goal ? 'Update' : 'Create'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default function GoalsPage() {
  const { data: goals = [], isLoading } = useGoals();
  const deleteGoal = useDeleteGoal();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Goal | undefined>();

  if (isLoading) return <PageLoader />;

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Goals</h1>
          <p className="text-slate-400 text-sm mt-0.5">{goals.filter(g => g.status === 'active').length} active goals</p>
        </div>
        <Button onClick={() => { setEditing(undefined); setDialogOpen(true); }} className="gradient-primary hover:opacity-90 text-white rounded-xl shadow-lg shadow-indigo-500/20">
          <Plus className="w-4 h-4 mr-2" /> New Goal
        </Button>
      </div>

      {goals.length === 0 ? (
        <EmptyState icon={TrendingUp} title="No goals yet" description="Set goals that move you towards your missions." action={
          <Button onClick={() => setDialogOpen(true)} className="gradient-primary text-white rounded-xl"><Plus className="w-4 h-4 mr-1" /> New Goal</Button>
        } />
      ) : (
        <div className="space-y-3">
          <AnimatePresence>
            {goals.map((goal, i) => (
              <motion.div key={goal._id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }} exit={{ opacity: 0 }}>
                <div className="glass glass-hover rounded-2xl p-5 group">
                  <div className="flex items-start gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="text-base font-semibold text-white truncate">{goal.title}</h3>
                        <Badge className={cn('text-xs border flex-shrink-0', statusColors[goal.status])}>{goal.status}</Badge>
                      </div>
                      {goal.description && <p className="text-sm text-slate-400 mb-3 line-clamp-1">{goal.description}</p>}
                      <div className="flex items-center gap-2">
                        <Progress value={goal.progress} className="flex-1 h-2 bg-white/5" />
                        <span className="text-xs text-slate-400 flex-shrink-0 w-9 text-right">{goal.progress}%</span>
                      </div>
                      {goal.deadline && <p className="text-xs text-slate-500 mt-1">Due {formatDate(goal.deadline)}</p>}
                    </div>
                    <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                      <button onClick={() => { setEditing(goal); setDialogOpen(true); }} className="text-slate-400 hover:text-indigo-400 transition-colors"><Pencil className="w-4 h-4" /></button>
                      <button onClick={() => deleteGoal.mutateAsync(goal._id)} className="text-slate-400 hover:text-red-400 transition-colors"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      <GoalDialog open={dialogOpen} onOpenChange={setDialogOpen} goal={editing} />
    </div>
  );
}
