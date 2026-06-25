import { useQuery } from '@tanstack/react-query';
import { useServices } from '@/core/di';
import { qk } from '@/core/query/keys';

/** Query hooks unwrap Result → throw on error so react-query's error state drives the UI. */
export function useBlogPost(id: string) {
  const { blog } = useServices();
  return useQuery({
    queryKey: qk.blog.detail(id),
    queryFn: async () => {
      const r = await blog.getPost(id);
      if (!r.ok) throw r.error;
      return r.value;
    },
    enabled: !!id,
  });
}
