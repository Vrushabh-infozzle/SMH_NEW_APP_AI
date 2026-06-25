import { useQuery } from '@tanstack/react-query';
import { useServices } from '@/core/di';
import { qk } from '@/core/query/keys';

/** Query hooks unwrap Result → throw on error so react-query's error state drives the UI. */
export function useWorkshops() {
  const { events } = useServices();
  return useQuery({
    queryKey: qk.events.workshops,
    queryFn: async () => {
      const r = await events.listWorkshops();
      if (!r.ok) throw r.error;
      return r.value;
    },
  });
}
