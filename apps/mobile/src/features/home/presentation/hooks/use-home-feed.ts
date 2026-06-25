import { useQuery } from '@tanstack/react-query';
import { useServices } from '@/core/di';
import { qk } from '@/core/query/keys';

/** Query hooks unwrap Result → throw on error so react-query's error state drives the UI. */
export function useHomeFeed() {
  const { home } = useServices();
  return useQuery({
    queryKey: qk.home.feed,
    queryFn: async () => {
      const r = await home.getFeed();
      if (!r.ok) throw r.error;
      return r.value;
    },
  });
}
