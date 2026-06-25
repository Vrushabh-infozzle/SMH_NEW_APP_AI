import { useQuery } from '@tanstack/react-query';
import { useServices } from '@/core/di';
import { qk } from '@/core/query/keys';

/** Query hooks unwrap Result → throw on error so react-query's error state drives the UI. */
export function usePreset(id: string) {
  const { breath } = useServices();
  return useQuery({
    queryKey: qk.breath.preset(id),
    queryFn: async () => {
      const r = await breath.getPreset(id);
      if (!r.ok) throw r.error;
      return r.value;
    },
    enabled: id.length > 0,
  });
}
