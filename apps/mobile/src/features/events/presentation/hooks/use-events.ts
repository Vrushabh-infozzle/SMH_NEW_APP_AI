import { useQuery } from '@tanstack/react-query';
import { useServices } from '@/core/di';
import { qk } from '@/core/query/keys';

/** Query hooks unwrap Result → throw on error so react-query's error state drives the UI. */
export function useEvents(filter?: string) {
  const { events } = useServices();
  return useQuery({
    queryKey: qk.events.list(filter),
    queryFn: async () => {
      const r = await events.listEvents(filter);
      if (!r.ok) throw r.error;
      return r.value;
    },
  });
}
