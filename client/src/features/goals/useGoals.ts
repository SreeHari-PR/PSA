import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/axios';
import { Goal } from '@/types';
import toast from 'react-hot-toast';

async function fetchGoals(missionId?: string): Promise<Goal[]> {
  const params = missionId ? { missionId } : {};
  const { data } = await api.get('/goals', { params });
  return data.data;
}

async function createGoal(payload: Partial<Goal>): Promise<Goal> {
  const { data } = await api.post('/goals', payload);
  return data.data;
}

async function updateGoal({ id, ...payload }: Partial<Goal> & { id: string }): Promise<Goal> {
  const { data } = await api.put(`/goals/${id}`, payload);
  return data.data;
}

async function deleteGoal(id: string): Promise<void> {
  await api.delete(`/goals/${id}`);
}

export function useGoals(missionId?: string) {
  return useQuery({ queryKey: ['goals', missionId], queryFn: () => fetchGoals(missionId) });
}

export function useCreateGoal() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createGoal,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['goals'] }); toast.success('Goal created'); },
    onError: () => toast.error('Failed to create goal'),
  });
}

export function useUpdateGoal() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: updateGoal,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['goals'] }); toast.success('Goal updated'); },
    onError: () => toast.error('Failed to update goal'),
  });
}

export function useDeleteGoal() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deleteGoal,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['goals'] }); toast.success('Goal deleted'); },
    onError: () => toast.error('Failed to delete goal'),
  });
}
