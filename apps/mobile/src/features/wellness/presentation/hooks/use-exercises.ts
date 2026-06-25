import { useQuery } from '@tanstack/react-query';
import { useServices } from '@/core/di';
import { qk } from '@/core/query/keys';

/** Query hooks unwrap Result → throw on error so react-query's error state drives the UI. */
export function useExercises() {
  const { wellness } = useServices();
  return useQuery({
    queryKey: qk.wellness.exercises,
    queryFn: async () => {
      const r = await wellness.listExercises();
      if (!r.ok) throw r.error;
      return r.value;
    },
  });
}
