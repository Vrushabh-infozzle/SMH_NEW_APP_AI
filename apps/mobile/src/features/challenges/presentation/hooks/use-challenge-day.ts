import { useQuery } from '@tanstack/react-query';
import { useServices } from '@/core/di';
import { qk } from '@/core/query/keys';

/** Query hooks unwrap Result → throw on error so react-query's error state drives the UI. */
export function useChallengeDay(day: number) {
  const { challenges } = useServices();
  return useQuery({
    queryKey: qk.challenges.day(day),
    queryFn: async () => {
      const r = await challenges.getChallengeDay(day);
      if (!r.ok) throw r.error;
      return r.value;
    },
    enabled: Number.isFinite(day) && day > 0,
  });
}
