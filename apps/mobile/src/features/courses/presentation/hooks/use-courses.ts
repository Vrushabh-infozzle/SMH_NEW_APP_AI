import { useQuery } from '@tanstack/react-query';
import { useServices } from '@/core/di';
import { qk } from '@/core/query/keys';

/** Query hooks unwrap Result → throw on error so react-query's error state drives the UI. */
export function useCourses() {
  const { courses } = useServices();
  return useQuery({
    queryKey: qk.courses.list,
    queryFn: async () => {
      const r = await courses.listCourses();
      if (!r.ok) throw r.error;
      return r.value;
    },
  });
}
