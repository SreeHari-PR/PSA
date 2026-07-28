'use client';

import { useState } from 'react';
import { useMissions, useCreateMission, useUpdateMission, useDeleteMission } from '@/features/missions/useMissions';
import { Mission } from '@/types';
import { EmptyState } from '@/components/shared/EmptyState';
import { PageLoader } from '@/components/shared/LoadingSpinner';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion, AnimatePresence } from 'framer-motion';
import { Target, Plus, Trash2, Pencil, Calendar } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useEffect } from 'react';

const missionSchema = z.object({
  title: z.string().min(1, 'Required'),
  vision: z.string().optional(),
  why: z.string().optional(),
  targetYear: z.string().min(4, 'Enter a year'),
  status: z.enum(['active', 'completed', 'archived']),
});
type MissionForm = z.infer<typeof missionSchema>;

const statusColors: Record<string, string> = {
  active: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/20',
  completed: 'bg-indigo-500/15 text-indigo-400 border-indigo-500/20',
  archived: 'bg-slate-500/15 text-slate-400 border-slate-500/20',
};

function MissionDialog({ open, onOpenChange, mission }: { open: boolean; onOpenChange: (v: boolean) => void; mission?: Mission }) {
  const createMission = useCreateMission();
  const updateMission = useUpdateMission();
  const { register, handleSubmit, reset, setValue, watch, formState: { errors } } = useForm<MissionForm>({
    resolver: zodResolver(missionSchema),
    defaultValues: { status: 'active', targetYear: String(new Date().getFullYear() + 5) },
  });

  useEffect(() => {
    if (mission) {
      reset({ title: mission.title, vision: mission.vision, why: mission.why, targetYear: String(mission.targetYear), status: mission.status });
    } else {
      reset({ status: 'active', targetYear: String(new Date().getFullYear() + 5) });
    }
  }, [mission, reset]);

  async function onSubmit(values: MissionForm) {
    const payload = { ...values, targetYear: Number(values.targetYear) };
    if (mission) await updateMission.mutateAsync({ id: mission._id, ...payload });
    else await createMission.mutateAsync(payload);
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-[#1E293B] border-white/10 text-slate-200 max-w-lg">
        <DialogHeader><DialogTitle className="text-white">{mission ? 'Edit Mission' : 'New Mission'}</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 mt-2">
          <div>
            <Label className="text-slate-300 text-sm">Title</Label>
            <Input {...register('title')} placeholder="My life mission" className="mt-1 bg-white/5 border-white/10 text-white placeholder:text-slate-500" />
            {errors.title && <p className="text-xs text-red-400 mt-1">{errors.title.message}</p>}
          </div>
          <div>
            <Label className="text-slate-300 text-sm">Vision</Label>
            <Textarea {...register('vision')} placeholder="What does success look like?" className="mt-1 bg-white/5 border-white/10 text-white placeholder:text-slate-500 resize-none" rows={2} />
          </div>
          <div>
            <Label className="text-slate-300 text-sm">Why</Label>
            <Textarea {...register('why')} placeholder="Why does this matter to you?" className="mt-1 bg-white/5 border-white/10 text-white placeholder:text-slate-500 resize-none" rows={2} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-slate-300 text-sm">Target Year</Label>
              <Input type="number" {...register('targetYear')} className="mt-1 bg-white/5 border-white/10 text-white" />
              {errors.targetYear && <p className="text-xs text-red-400 mt-1">{errors.targetYear.message}</p>}
            </div>
            <div>
              <Label className="text-slate-300 text-sm">Status</Label>
              <Select value={watch('status')} onValueChange={(v) => setValue('status', v as MissionForm['status'])}>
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
            <Button type="submit" disabled={createMission.isPending || updateMission.isPending} className="flex-1 gradient-primary hover:opacity-90 text-white">
              {createMission.isPending || updateMission.isPending ? 'Saving...' : mission ? 'Update' : 'Create'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default function MissionsPage() {
  const { data: missions = [], isLoading } = useMissions();
  const deleteMission = useDeleteMission();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Mission | undefined>();

  if (isLoading) return <PageLoader />;

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Missions</h1>
          <p className="text-slate-400 text-sm mt-0.5">Your long-term life objectives</p>
        </div>
        <Button onClick={() => { setEditing(undefined); setDialogOpen(true); }} className="gradient-primary hover:opacity-90 text-white rounded-xl shadow-lg shadow-indigo-500/20">
          <Plus className="w-4 h-4 mr-2" /> New Mission
        </Button>
      </div>

      {missions.length === 0 ? (
        <EmptyState icon={Target} title="No missions yet" description="Define your long-term life objectives." action={
          <Button onClick={() => setDialogOpen(true)} className="gradient-primary text-white rounded-xl"><Plus className="w-4 h-4 mr-1" /> New Mission</Button>
        } />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <AnimatePresence>
            {missions.map((mission, i) => (
              <motion.div key={mission._id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} exit={{ opacity: 0 }}>
                <div className="glass glass-hover rounded-2xl p-6 group h-full">
                  <div className="flex items-start justify-between mb-3">
                    <div className="w-10 h-10 rounded-xl bg-indigo-500/15 flex items-center justify-center">
                      <Target className="w-5 h-5 text-indigo-400" />
                    </div>
                    <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => { setEditing(mission); setDialogOpen(true); }} className="text-slate-400 hover:text-indigo-400 transition-colors"><Pencil className="w-4 h-4" /></button>
                      <button onClick={() => deleteMission.mutateAsync(mission._id)} className="text-slate-400 hover:text-red-400 transition-colors"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </div>
                  <h3 className="text-lg font-semibold text-white mb-2">{mission.title}</h3>
                  {mission.vision && <p className="text-sm text-slate-400 mb-3 line-clamp-2">{mission.vision}</p>}
                  <div className="flex items-center gap-2 mt-auto">
                    <Badge className={cn('text-xs border', statusColors[mission.status])}>{mission.status}</Badge>
                    <span className="text-xs text-slate-500 flex items-center gap-1"><Calendar className="w-3 h-3" /> {mission.targetYear}</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      <MissionDialog open={dialogOpen} onOpenChange={setDialogOpen} mission={editing} />
    </div>
  );
}
