import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/axios';
import { WeeklyReview } from '@/types';
import toast from 'react-hot-toast';

async function fetchReviews(): Promise<WeeklyReview[]> {
  const { data } = await api.get('/reviews');
  return data.data;
}

async function createReview(payload: Partial<WeeklyReview>): Promise<WeeklyReview> {
  const { data } = await api.post('/reviews', payload);
  return data.data;
}

async function updateReview({ id, ...payload }: Partial<WeeklyReview> & { id: string }): Promise<WeeklyReview> {
  const { data } = await api.put(`/reviews/${id}`, payload);
  return data.data;
}

export function useReviews() {
  return useQuery({ queryKey: ['reviews'], queryFn: fetchReviews });
}

export function useCreateReview() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createReview,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['reviews'] }); toast.success('Review saved'); },
    onError: () => toast.error('Failed to save review'),
  });
}

export function useUpdateReview() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: updateReview,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['reviews'] }); toast.success('Review updated'); },
  });
}
