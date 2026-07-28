'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useCreateTask, useUpdateTask } from '@/features/tasks/useTasks';
import { useProjects } from '@/features/projects/useProjects';
import { Task } from '@/types';
import { useEffect } from 'react';

const taskSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().optional(),
  priority: z.enum(['low', 'medium', 'high', 'urgent']),
  status: z.enum(['todo', 'in_progress', 'done']),
  deadline: z.string().optional(),
  estimatedTime: z.string().optional(),
  tags: z.string().optional(),
  notes: z.string().optional(),
  projectId: z.string().optional(),
});

type TaskFormValues = z.infer<typeof taskSchema>;

interface TaskFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  task?: Task;
}

export function TaskFormDialog({ open, onOpenChange, task }: TaskFormDialogProps) {
  const createTask = useCreateTask();
  const updateTask = useUpdateTask();
  const { data: projects = [] } = useProjects();

  const { register, handleSubmit, reset, setValue, watch, formState: { errors } } = useForm<TaskFormValues>({
    resolver: zodResolver(taskSchema),
    defaultValues: { priority: 'medium', status: 'todo' },
  });

  useEffect(() => {
    if (task) {
      reset({
        title: task.title,
        description: task.description,
        priority: task.priority,
        status: task.status,
        deadline: task.deadline ? task.deadline.slice(0, 10) : '',
        estimatedTime: task.estimatedTime?.toString() ?? '',
        tags: task.tags.join(', '),
        notes: task.notes,
        projectId: task.projectId ?? '',
      });
    } else {
      reset({ priority: 'medium', status: 'todo' });
    }
  }, [task, reset]);

  async function onSubmit(values: TaskFormValues) {
    const payload = {
      ...values,
      estimatedTime: values.estimatedTime ? Number(values.estimatedTime) : null,
      tags: values.tags ? values.tags.split(',').map((t) => t.trim()).filter(Boolean) : [],
      projectId: values.projectId || null,
    };

    if (task) {
      await updateTask.mutateAsync({ id: task._id, ...payload });
    } else {
      await createTask.mutateAsync(payload);
    }
    onOpenChange(false);
  }

  const isPending = createTask.isPending || updateTask.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-[#1E293B] border-white/10 text-slate-200 max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-white">{task ? 'Edit Task' : 'New Task'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 mt-2">
          <div>
            <Label className="text-slate-300 text-sm">Title</Label>
            <Input {...register('title')} placeholder="Task title" className="mt-1 bg-white/5 border-white/10 text-white placeholder:text-slate-500" />
            {errors.title && <p className="text-xs text-red-400 mt-1">{errors.title.message}</p>}
          </div>
          <div>
            <Label className="text-slate-300 text-sm">Description</Label>
            <Textarea {...register('description')} placeholder="Optional description" className="mt-1 bg-white/5 border-white/10 text-white placeholder:text-slate-500 resize-none" rows={2} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-slate-300 text-sm">Priority</Label>
              <Select value={watch('priority')} onValueChange={(v) => setValue('priority', v as TaskFormValues['priority'])}>
                <SelectTrigger className="mt-1 bg-white/5 border-white/10 text-slate-200">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-[#1E293B] border-white/10 text-slate-200">
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="urgent">Urgent</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-slate-300 text-sm">Status</Label>
              <Select value={watch('status')} onValueChange={(v) => setValue('status', v as TaskFormValues['status'])}>
                <SelectTrigger className="mt-1 bg-white/5 border-white/10 text-slate-200">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-[#1E293B] border-white/10 text-slate-200">
                  <SelectItem value="todo">To Do</SelectItem>
                  <SelectItem value="in_progress">In Progress</SelectItem>
                  <SelectItem value="done">Done</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-slate-300 text-sm">Deadline</Label>
              <Input type="date" {...register('deadline')} className="mt-1 bg-white/5 border-white/10 text-white" />
            </div>
            <div>
              <Label className="text-slate-300 text-sm">Est. Time (min)</Label>
              <Input type="number" {...register('estimatedTime')} placeholder="60" className="mt-1 bg-white/5 border-white/10 text-white placeholder:text-slate-500" />
            </div>
          </div>
          {projects.length > 0 && (
            <div>
              <Label className="text-slate-300 text-sm">Project</Label>
              <Select value={watch('projectId') || ''} onValueChange={(v) => setValue('projectId', v || undefined)}>
                <SelectTrigger className="mt-1 bg-white/5 border-white/10 text-slate-200">
                  <SelectValue placeholder="No project" />
                </SelectTrigger>
                <SelectContent className="bg-[#1E293B] border-white/10 text-slate-200">
                  <SelectItem value="">No project</SelectItem>
                  {projects.map((p) => <SelectItem key={p._id} value={p._id}>{p.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          )}
          <div>
            <Label className="text-slate-300 text-sm">Tags (comma separated)</Label>
            <Input {...register('tags')} placeholder="work, important, review" className="mt-1 bg-white/5 border-white/10 text-white placeholder:text-slate-500" />
          </div>
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} className="flex-1 border-white/10 text-slate-300 hover:bg-white/5">
              Cancel
            </Button>
            <Button type="submit" disabled={isPending} className="flex-1 gradient-primary hover:opacity-90 text-white">
              {isPending ? 'Saving...' : task ? 'Update' : 'Create'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
