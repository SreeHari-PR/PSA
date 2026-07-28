import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/axios';
import { Mission } from '@/types';
import toast from 'react-hot-toast';

async function fetchMissions(): Promise<Mission[]> {
  const { data } = await api.get('/missions');
  return data.data;
}

async function createMission(payload: Partial<Mission>): Promise<Mission> {
  const { data } = await api.post('/missions', payload);
  return data.data;
}

async function updateMission({ id, ...payload }: Partial<Mission> & { id: string }): Promise<Mission> {
  const { data } = await api.put(`/missions/${id}`, payload);
  return data.data;
}

async function deleteMission(id: string): Promise<void> {
  await api.delete(`/missions/${id}`);
}

export function useMissions() {
  return useQuery({ queryKey: ['missions'], queryFn: fetchMissions });
}

export function useCreateMission() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createMission,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['missions'] }); toast.success('Mission created'); },
    onError: () => toast.error('Failed to create mission'),
  });
}

export function useUpdateMission() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: updateMission,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['missions'] }); toast.success('Mission updated'); },
    onError: () => toast.error('Failed to update mission'),
  });
}

export function useDeleteMission() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deleteMission,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['missions'] }); toast.success('Mission deleted'); },
    onError: () => toast.error('Failed to delete mission'),
  });
}
