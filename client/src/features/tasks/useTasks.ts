import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/axios';
import { Task } from '@/types';
import toast from 'react-hot-toast';

interface TaskFilters {
  projectId?: string;
  status?: string;
  priority?: string;
}

async function fetchTasks(filters?: TaskFilters): Promise<Task[]> {
  const { data } = await api.get('/tasks', { params: filters });
  return data.data;
}

async function createTask(payload: Partial<Task>): Promise<Task> {
  const { data } = await api.post('/tasks', payload);
  return data.data;
}

async function updateTask({ id, ...payload }: Partial<Task> & { id: string }): Promise<Task> {
  const { data } = await api.put(`/tasks/${id}`, payload);
  return data.data;
}

async function deleteTask(id: string): Promise<void> {
  await api.delete(`/tasks/${id}`);
}

export function useTasks(filters?: TaskFilters) {
  return useQuery({ queryKey: ['tasks', filters], queryFn: () => fetchTasks(filters) });
}

export function useCreateTask() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createTask,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['tasks'] }); toast.success('Task created'); },
    onError: () => toast.error('Failed to create task'),
  });
}

export function useUpdateTask() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: updateTask,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['tasks'] }); },
    onError: () => toast.error('Failed to update task'),
  });
}

export function useDeleteTask() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deleteTask,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['tasks'] }); toast.success('Task deleted'); },
    onError: () => toast.error('Failed to delete task'),
  });
}
