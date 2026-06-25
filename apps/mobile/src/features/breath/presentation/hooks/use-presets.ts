import { useQuery } from '@tanstack/react-query';
import { useServices } from '@/core/di';
import { qk } from '@/core/query/keys';

/** Query hooks unwrap Result → throw on error so react-query's error state drives the UI. */
export function usePresets() {
  const { breath } = useServices();
  return useQuery({
    queryKey: qk.breath.presets,
    queryFn: async () => {
      const r = await breath.getPresets();
      if (!r.ok) throw r.error;
      return r.value;
    },
  });
}
