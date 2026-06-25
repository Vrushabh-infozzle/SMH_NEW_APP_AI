import { useQuery } from '@tanstack/react-query';
import { useServices } from '@/core/di';
import { qk } from '@/core/query/keys';

/** Query hooks unwrap Result → throw on error so react-query's error state drives the UI. */
export function useActiveChallenge() {
  const { challenges } = useServices();
  return useQuery({
    queryKey: qk.challenges.active,
    queryFn: async () => {
      const r = await challenges.getActiveChallenge();
      if (!r.ok) throw r.error;
      return r.value;
    },
  });
}
