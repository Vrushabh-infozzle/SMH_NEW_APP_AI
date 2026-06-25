import { useQuery } from '@tanstack/react-query';
import { useServices } from '@/core/di';
import { qk } from '@/core/query/keys';

/** Query hooks unwrap Result → throw on error so react-query's error state drives the UI. */
export function useThread(id: string) {
  const { community } = useServices();
  return useQuery({
    queryKey: qk.community.thread(id),
    enabled: !!id,
    queryFn: async () => {
      const r = await community.getThread(id);
      if (!r.ok) throw r.error;
      return r.value;
    },
  });
}
