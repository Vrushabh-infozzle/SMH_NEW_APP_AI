import { useQuery } from '@tanstack/react-query';
import { useServices } from '@/core/di';
import { qk } from '@/core/query/keys';

/** Query hooks unwrap Result → throw on error so react-query's error state drives the UI. */
export function usePlans() {
  const { subscription } = useServices();
  return useQuery({
    queryKey: qk.subscription.plans,
    queryFn: async () => {
      const r = await subscription.getPlans();
      if (!r.ok) throw r.error;
      return r.value;
    },
  });
}
