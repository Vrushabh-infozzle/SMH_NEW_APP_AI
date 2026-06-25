import { useQuery } from '@tanstack/react-query';
import { useServices } from '@/core/di';
import { qk } from '@/core/query/keys';

/** Query hooks unwrap Result → throw on error so react-query's error state drives the UI. */
export function useLesson(id: string) {
  const { courses } = useServices();
  return useQuery({
    queryKey: qk.courses.lesson(id),
    queryFn: async () => {
      const r = await courses.getLesson(id);
      if (!r.ok) throw r.error;
      return r.value;
    },
    enabled: !!id,
  });
}
