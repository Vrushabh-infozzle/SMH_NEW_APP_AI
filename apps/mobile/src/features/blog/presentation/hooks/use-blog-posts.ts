import { useQuery } from '@tanstack/react-query';
import { useServices } from '@/core/di';
import { qk } from '@/core/query/keys';

/** Query hooks unwrap Result → throw on error so react-query's error state drives the UI. */
export function useBlogPosts() {
  const { blog } = useServices();
  return useQuery({
    queryKey: qk.blog.list,
    queryFn: async () => {
      const r = await blog.listPosts();
      if (!r.ok) throw r.error;
      return r.value;
    },
  });
}
