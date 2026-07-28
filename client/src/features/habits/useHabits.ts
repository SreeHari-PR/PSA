import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/axios';
import { Habit } from '@/types';
import toast from 'react-hot-toast';

async function fetchHabits(): Promise<Habit[]> {
  const { data } = await api.get('/habits');
  return data.data;
}

async function createHabit(payload: Partial<Habit>): Promise<Habit> {
  const { data } = await api.post('/habits', payload);
  return data.data;
}

async function updateHabit({ id, ...payload }: Partial<Habit> & { id: string }): Promise<Habit> {
  const { data } = await api.put(`/habits/${id}`, payload);
  return data.data;
}

async function deleteHabit(id: string): Promise<void> {
  await api.delete(`/habits/${id}`);
}

async function completeHabit(id: string): Promise<Habit> {
  const { data } = await api.post(`/habits/${id}/complete`);
  return data.data;
}

export function useHabits() {
  return useQuery({ queryKey: ['habits'], queryFn: fetchHabits });
}

export function useCreateHabit() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createHabit,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['habits'] }); toast.success('Habit created'); },
    onError: () => toast.error('Failed to create habit'),
  });
}

export function useUpdateHabit() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: updateHabit,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['habits'] }); toast.success('Habit updated'); },
  });
}

export function useDeleteHabit() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deleteHabit,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['habits'] }); toast.success('Habit deleted'); },
  });
}

export function useCompleteHabit() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: completeHabit,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['habits'] }); toast.success('Habit completed! 🔥'); },
  });
}
