import { useQuery } from '@tanstack/react-query';
import { useServices } from '@/core/di';
import { qk } from '@/core/query/keys';

/** Query hooks unwrap Result → throw on error so react-query's error state drives the UI. */
export function useYoga() {
  const { wellness } = useServices();
  return useQuery({
    queryKey: qk.wellness.yoga,
    queryFn: async () => {
      const r = await wellness.listYoga();
      if (!r.ok) throw r.error;
      return r.value;
    },
  });
}
