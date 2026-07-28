import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/axios';
import { Project } from '@/types';
import toast from 'react-hot-toast';

async function fetchProjects(goalId?: string): Promise<Project[]> {
  const params = goalId ? { goalId } : {};
  const { data } = await api.get('/projects', { params });
  return data.data;
}

async function createProject(payload: Partial<Project>): Promise<Project> {
  const { data } = await api.post('/projects', payload);
  return data.data;
}

async function updateProject({ id, ...payload }: Partial<Project> & { id: string }): Promise<Project> {
  const { data } = await api.put(`/projects/${id}`, payload);
  return data.data;
}

async function deleteProject(id: string): Promise<void> {
  await api.delete(`/projects/${id}`);
}

export function useProjects(goalId?: string) {
  return useQuery({ queryKey: ['projects', goalId], queryFn: () => fetchProjects(goalId) });
}

export function useCreateProject() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createProject,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['projects'] }); toast.success('Project created'); },
    onError: () => toast.error('Failed to create project'),
  });
}

export function useUpdateProject() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: updateProject,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['projects'] }); toast.success('Project updated'); },
    onError: () => toast.error('Failed to update project'),
  });
}

export function useDeleteProject() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deleteProject,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['projects'] }); toast.success('Project deleted'); },
    onError: () => toast.error('Failed to delete project'),
  });
}
