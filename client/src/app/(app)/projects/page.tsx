'use client';

import { useState, useEffect } from 'react';
import { useProjects, useCreateProject, useUpdateProject, useDeleteProject } from '@/features/projects/useProjects';
import { useGoals } from '@/features/goals/useGoals';
import { Project } from '@/types';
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
import { FolderOpen, Plus, Trash2, Pencil } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useEffect as useE } from 'react';

const projectSchema = z.object({
  name: z.string().min(1, 'Required'),
  description: z.string().optional(),
  goalId: z.string().optional(),
  status: z.enum(['planning', 'active', 'completed', 'archived']),
  progress: z.string().optional(),
});
type ProjectForm = z.infer<typeof projectSchema>;

const statusColors: Record<string, string> = {
  planning: 'bg-amber-500/15 text-amber-400 border-amber-500/20',
  active: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/20',
  completed: 'bg-indigo-500/15 text-indigo-400 border-indigo-500/20',
  archived: 'bg-slate-500/15 text-slate-400 border-slate-500/20',
};

function ProjectDialog({ open, onOpenChange, project }: { open: boolean; onOpenChange: (v: boolean) => void; project?: Project }) {
  const createProject = useCreateProject();
  const updateProject = useUpdateProject();
  const { data: goals = [] } = useGoals();
  const { register, handleSubmit, reset, setValue, watch, formState: { errors } } = useForm<ProjectForm>({
    resolver: zodResolver(projectSchema),
    defaultValues: { status: 'active' },
  });

  useEffect(() => {
    if (project) {
      reset({ name: project.name, description: project.description, goalId: project.goalId ?? '', status: project.status, progress: String(project.progress) });
    } else reset({ status: 'active' });
  }, [project, reset]);

  async function onSubmit(values: ProjectForm) {
    const payload = { ...values, progress: Number(values.progress ?? 0), goalId: values.goalId || null };
    if (project) await updateProject.mutateAsync({ id: project._id, ...payload });
    else await createProject.mutateAsync(payload);
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-[#1E293B] border-white/10 text-slate-200 max-w-lg">
        <DialogHeader><DialogTitle className="text-white">{project ? 'Edit Project' : 'New Project'}</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 mt-2">
          <div>
            <Label className="text-slate-300 text-sm">Name</Label>
            <Input {...register('name')} placeholder="Project name" className="mt-1 bg-white/5 border-white/10 text-white placeholder:text-slate-500" />
            {errors.name && <p className="text-xs text-red-400 mt-1">{errors.name.message}</p>}
          </div>
          <div>
            <Label className="text-slate-300 text-sm">Description</Label>
            <Textarea {...register('description')} placeholder="What's this project about?" className="mt-1 bg-white/5 border-white/10 text-white placeholder:text-slate-500 resize-none" rows={2} />
          </div>
          {goals.length > 0 && (
            <div>
              <Label className="text-slate-300 text-sm">Goal</Label>
              <Select value={watch('goalId') || ''} onValueChange={(v) => setValue('goalId', v as any)}>
                <SelectTrigger className="mt-1 bg-white/5 border-white/10 text-slate-200"><SelectValue placeholder="No goal" /></SelectTrigger>
                <SelectContent className="bg-[#1E293B] border-white/10 text-slate-200">
                  <SelectItem value="">No goal</SelectItem>
                  {goals.map((g) => <SelectItem key={g._id} value={g._id}>{g.title}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          )}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-slate-300 text-sm">Status</Label>
              <Select value={watch('status')} onValueChange={(v) => setValue('status', v as ProjectForm['status'])}>
                <SelectTrigger className="mt-1 bg-white/5 border-white/10 text-slate-200"><SelectValue /></SelectTrigger>
                <SelectContent className="bg-[#1E293B] border-white/10 text-slate-200">
                  <SelectItem value="planning">Planning</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="archived">Archived</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-slate-300 text-sm">Progress %</Label>
              <Input type="number" min={0} max={100} {...register('progress')} placeholder="0" className="mt-1 bg-white/5 border-white/10 text-white" />
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} className="flex-1 border-white/10 text-slate-300 hover:bg-white/5">Cancel</Button>
            <Button type="submit" disabled={createProject.isPending || updateProject.isPending} className="flex-1 gradient-primary hover:opacity-90 text-white">
              {createProject.isPending || updateProject.isPending ? 'Saving...' : project ? 'Update' : 'Create'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default function ProjectsPage() {
  const { data: projects = [], isLoading } = useProjects();
  const deleteProject = useDeleteProject();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Project | undefined>();

  if (isLoading) return <PageLoader />;

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Projects</h1>
          <p className="text-slate-400 text-sm mt-0.5">{projects.filter(p => p.status === 'active').length} active projects</p>
        </div>
        <Button onClick={() => { setEditing(undefined); setDialogOpen(true); }} className="gradient-primary hover:opacity-90 text-white rounded-xl shadow-lg shadow-indigo-500/20">
          <Plus className="w-4 h-4 mr-2" /> New Project
        </Button>
      </div>

      {projects.length === 0 ? (
        <EmptyState icon={FolderOpen} title="No projects yet" description="Organise your work into projects." action={
          <Button onClick={() => setDialogOpen(true)} className="gradient-primary text-white rounded-xl"><Plus className="w-4 h-4 mr-1" /> New Project</Button>
        } />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <AnimatePresence>
            {projects.map((project, i) => (
              <motion.div key={project._id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} exit={{ opacity: 0 }}>
                <div className="glass glass-hover rounded-2xl p-5 group h-full flex flex-col">
                  <div className="flex items-start justify-between mb-3">
                    <div className="w-10 h-10 rounded-xl bg-cyan-500/15 flex items-center justify-center">
                      <FolderOpen className="w-5 h-5 text-cyan-400" />
                    </div>
                    <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => { setEditing(project); setDialogOpen(true); }} className="text-slate-400 hover:text-indigo-400 transition-colors"><Pencil className="w-4 h-4" /></button>
                      <button onClick={() => deleteProject.mutateAsync(project._id)} className="text-slate-400 hover:text-red-400 transition-colors"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </div>
                  <h3 className="text-base font-semibold text-white mb-1">{project.name}</h3>
                  {project.description && <p className="text-sm text-slate-400 mb-3 line-clamp-2 flex-1">{project.description}</p>}
                  <div className="mt-auto">
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <Badge className={cn('text-xs border', statusColors[project.status])}>{project.status}</Badge>
                      <span className="text-slate-400">{project.progress}%</span>
                    </div>
                    <Progress value={project.progress} className="h-1.5 bg-white/5" />
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      <ProjectDialog open={dialogOpen} onOpenChange={setDialogOpen} project={editing} />
    </div>
  );
}
