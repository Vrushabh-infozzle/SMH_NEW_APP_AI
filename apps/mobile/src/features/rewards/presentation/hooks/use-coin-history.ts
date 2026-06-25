import { useQuery } from '@tanstack/react-query';
import { useServices } from '@/core/di';
import { qk } from '@/core/query/keys';

/** Query hooks unwrap Result → throw on error so react-query's error state drives the UI. */
export function useCoinHistory() {
  const { rewards } = useServices();
  return useQuery({
    queryKey: qk.rewards.history,
    queryFn: async () => {
      const r = await rewards.getHistory();
      if (!r.ok) throw r.error;
      return r.value;
    },
  });
}
