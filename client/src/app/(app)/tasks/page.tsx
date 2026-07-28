'use client';

import { useState } from 'react';
import { useTasks, useUpdateTask, useDeleteTask } from '@/features/tasks/useTasks';
import { Task, TaskStatus } from '@/types';
import { TaskFormDialog } from '@/components/tasks/TaskFormDialog';
import { EmptyState } from '@/components/shared/EmptyState';
import { PageLoader } from '@/components/shared/LoadingSpinner';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, CheckSquare, Search, Trash2, CheckCircle, Circle, Clock, Tag } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatDate, isOverdue } from '@/utils/dateHelpers';
import toast from 'react-hot-toast';

const priorityColors: Record<string, string> = {
  urgent: 'bg-red-500/15 text-red-400 border-red-500/20',
  high: 'bg-amber-500/15 text-amber-400 border-amber-500/20',
  medium: 'bg-cyan-500/15 text-cyan-400 border-cyan-500/20',
  low: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/20',
};

const kanbanColumns: { id: TaskStatus; label: string; color: string }[] = [
  { id: 'todo', label: 'To Do', color: 'border-slate-500/30' },
  { id: 'in_progress', label: 'In Progress', color: 'border-indigo-500/30' },
  { id: 'done', label: 'Done', color: 'border-emerald-500/30' },
];

function TaskCard({ task, onEdit, onDelete, onToggle }: {
  task: Task;
  onEdit: (t: Task) => void;
  onDelete: (id: string) => void;
  onToggle: (t: Task) => void;
}) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      whileHover={{ y: -2 }}
      className={cn('glass glass-hover rounded-xl p-4 cursor-pointer group', task.status === 'done' && 'opacity-60')}
      onClick={() => onEdit(task)}
    >
      <div className="flex items-start gap-3">
        <button
          onClick={(e) => { e.stopPropagation(); onToggle(task); }}
          className="mt-0.5 flex-shrink-0 text-slate-400 hover:text-emerald-400 transition-colors"
        >
          {task.status === 'done' ? <CheckCircle className="w-5 h-5 text-emerald-400" /> : <Circle className="w-5 h-5" />}
        </button>
        <div className="flex-1 min-w-0">
          <p className={cn('text-sm font-medium text-slate-200 truncate', task.status === 'done' && 'line-through text-slate-500')}>
            {task.title}
          </p>
          {task.description && <p className="text-xs text-slate-500 mt-1 truncate">{task.description}</p>}
          <div className="flex flex-wrap items-center gap-1.5 mt-2">
            <Badge className={cn('text-xs border', priorityColors[task.priority])}>{task.priority}</Badge>
            {task.deadline && (
              <span className={cn('text-xs flex items-center gap-1', isOverdue(task.deadline) && task.status !== 'done' ? 'text-red-400' : 'text-slate-500')}>
                <Clock className="w-3 h-3" /> {formatDate(task.deadline)}
              </span>
            )}
            {task.tags.slice(0, 2).map((tag) => (
              <span key={tag} className="text-xs text-slate-500 flex items-center gap-0.5">
                <Tag className="w-2.5 h-2.5" />{tag}
              </span>
            ))}
          </div>
        </div>
        <button
          onClick={(e) => { e.stopPropagation(); onDelete(task._id); }}
          className="opacity-0 group-hover:opacity-100 text-slate-500 hover:text-red-400 transition-all flex-shrink-0"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </motion.div>
  );
}

export default function TasksPage() {
  const { data: tasks = [], isLoading } = useTasks();
  const updateTask = useUpdateTask();
  const deleteTask = useDeleteTask();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | undefined>();
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterPriority, setFilterPriority] = useState('all');

  if (isLoading) return <PageLoader />;

  const filtered = tasks.filter((t) => {
    const matchSearch = t.title.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === 'all' || t.status === filterStatus;
    const matchPriority = filterPriority === 'all' || t.priority === filterPriority;
    return matchSearch && matchStatus && matchPriority;
  });

  function handleEdit(task: Task) {
    setEditingTask(task);
    setDialogOpen(true);
  }

  function handleNew() {
    setEditingTask(undefined);
    setDialogOpen(true);
  }

  async function handleDelete(id: string) {
    if (confirm('Delete this task?')) await deleteTask.mutateAsync(id);
  }

  async function handleToggle(task: Task) {
    const newStatus: TaskStatus = task.status === 'done' ? 'todo' : 'done';
    await updateTask.mutateAsync({ id: task._id, status: newStatus });
    if (newStatus === 'done') toast.success('Task completed! ✅');
  }

  const sharedProps = { onEdit: handleEdit, onDelete: handleDelete, onToggle: handleToggle };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Tasks</h1>
          <p className="text-slate-400 text-sm mt-0.5">{tasks.length} total · {tasks.filter(t => t.status === 'done').length} completed</p>
        </div>
        <Button onClick={handleNew} className="gradient-primary hover:opacity-90 text-white rounded-xl shadow-lg shadow-indigo-500/20">
          <Plus className="w-4 h-4 mr-2" /> New Task
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search tasks..." className="pl-9 bg-white/5 border-white/10 text-white placeholder:text-slate-500" />
        </div>
        <Select value={filterStatus} onValueChange={(v) => v && setFilterStatus(v)}>
          <SelectTrigger className="w-36 bg-white/5 border-white/10 text-slate-300">
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="bg-[#1E293B] border-white/10 text-slate-200">
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="todo">To Do</SelectItem>
            <SelectItem value="in_progress">In Progress</SelectItem>
            <SelectItem value="done">Done</SelectItem>
          </SelectContent>
        </Select>
        <Select value={filterPriority} onValueChange={(v) => v && setFilterPriority(v)}>
          <SelectTrigger className="w-36 bg-white/5 border-white/10 text-slate-300">
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="bg-[#1E293B] border-white/10 text-slate-200">
            <SelectItem value="all">All Priorities</SelectItem>
            <SelectItem value="urgent">Urgent</SelectItem>
            <SelectItem value="high">High</SelectItem>
            <SelectItem value="medium">Medium</SelectItem>
            <SelectItem value="low">Low</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Views */}
      <Tabs defaultValue="list">
        <TabsList className="bg-white/5 border border-white/10">
          <TabsTrigger value="list" className="data-[state=active]:bg-indigo-500/20 data-[state=active]:text-indigo-300 text-slate-400">List</TabsTrigger>
          <TabsTrigger value="kanban" className="data-[state=active]:bg-indigo-500/20 data-[state=active]:text-indigo-300 text-slate-400">Kanban</TabsTrigger>
        </TabsList>

        {/* List View */}
        <TabsContent value="list" className="mt-4">
          {filtered.length === 0 ? (
            <EmptyState icon={CheckSquare} title="No tasks found" description="Create your first task or adjust filters." action={
              <Button onClick={handleNew} className="gradient-primary text-white rounded-xl"><Plus className="w-4 h-4 mr-1" /> New Task</Button>
            } />
          ) : (
            <div className="space-y-2">
              <AnimatePresence>
                {filtered.map((task) => (
                  <TaskCard key={task._id} task={task} {...sharedProps} />
                ))}
              </AnimatePresence>
            </div>
          )}
        </TabsContent>

        {/* Kanban View */}
        <TabsContent value="kanban" className="mt-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {kanbanColumns.map((col) => {
              const colTasks = filtered.filter((t) => t.status === col.id);
              return (
                <div key={col.id} className={cn('glass rounded-2xl p-4 border-t-2', col.color)}>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-semibold text-slate-200">{col.label}</h3>
                    <Badge className="bg-white/5 text-slate-400 border-white/10 border text-xs">{colTasks.length}</Badge>
                  </div>
                  <div className="space-y-2">
                    <AnimatePresence>
                      {colTasks.map((task) => (
                        <TaskCard key={task._id} task={task} {...sharedProps} />
                      ))}
                    </AnimatePresence>
                    {colTasks.length === 0 && (
                      <p className="text-xs text-slate-600 text-center py-6">No tasks here</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </TabsContent>
      </Tabs>

      <TaskFormDialog open={dialogOpen} onOpenChange={setDialogOpen} task={editingTask} />
    </div>
  );
}
