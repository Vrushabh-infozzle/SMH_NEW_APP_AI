import { useQuery } from '@tanstack/react-query';
import { useServices } from '@/core/di';
import { qk } from '@/core/query/keys';

/** Query hooks unwrap Result → throw on error so react-query's error state drives the UI. */
export function useCourse(id: string) {
  const { courses } = useServices();
  return useQuery({
    queryKey: qk.courses.detail(id),
    queryFn: async () => {
      const r = await courses.getCourse(id);
      if (!r.ok) throw r.error;
      return r.value;
    },
    enabled: !!id,
  });
}
