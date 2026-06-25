import { useQuery } from '@tanstack/react-query';
import { useServices } from '@/core/di';
import { qk } from '@/core/query/keys';

/** Query hooks unwrap Result → throw on error so react-query's error state drives the UI. */
export function useCategories() {
  const { library } = useServices();
  return useQuery({
    queryKey: qk.library.categories,
    queryFn: async () => {
      const r = await library.getCategories();
      if (!r.ok) throw r.error;
      return r.value;
    },
  });
}
