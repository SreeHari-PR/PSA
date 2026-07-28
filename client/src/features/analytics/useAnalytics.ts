import { useQuery } from '@tanstack/react-query';
import api from '@/lib/axios';
import { AnalyticsSummary } from '@/types';

async function fetchSummary(): Promise<AnalyticsSummary> {
  const { data } = await api.get('/analytics/summary');
  return data.data;
}

export function useAnalytics() {
  return useQuery({ queryKey: ['analytics'], queryFn: fetchSummary });
}
