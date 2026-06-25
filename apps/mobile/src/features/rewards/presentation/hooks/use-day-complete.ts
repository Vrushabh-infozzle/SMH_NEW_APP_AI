import { useQuery } from '@tanstack/react-query';
import { useServices } from '@/core/di';
import { qk } from '@/core/query/keys';

/** Query hooks unwrap Result → throw on error so react-query's error state drives the UI. */
export function useDayComplete() {
  const { rewards } = useServices();
  return useQuery({
    queryKey: qk.rewards.dayComplete,
    queryFn: async () => {
      const r = await rewards.getDayComplete();
      if (!r.ok) throw r.error;
      return r.value;
    },
  });
}
