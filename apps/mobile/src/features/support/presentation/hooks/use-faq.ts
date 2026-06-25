import { useQuery } from '@tanstack/react-query';
import { useServices } from '@/core/di';
import { qk } from '@/core/query/keys';

/** Query hooks unwrap Result → throw on error so react-query's error state drives the UI. */
export function useFaq() {
  const { support } = useServices();
  return useQuery({
    queryKey: qk.support.faq,
    queryFn: async () => {
      const r = await support.getFaq();
      if (!r.ok) throw r.error;
      return r.value;
    },
  });
}
