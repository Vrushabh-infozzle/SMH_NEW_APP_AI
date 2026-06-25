import { useQuery } from '@tanstack/react-query';
import { useServices } from '@/core/di';
import { qk } from '@/core/query/keys';

/** Query hooks unwrap Result → throw on error so react-query's error state drives the UI. */
export function useGuides() {
  const { onboarding } = useServices();
  return useQuery({
    queryKey: qk.onboarding.guides,
    queryFn: async () => {
      const r = await onboarding.getGuides();
      if (!r.ok) throw r.error;
      return r.value;
    },
  });
}
