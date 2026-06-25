import { useQuery } from '@tanstack/react-query';
import { useServices } from '@/core/di';
import { qk } from '@/core/query/keys';

/** Query hooks unwrap Result → throw on error so react-query's error state drives the UI. */
export function useHabit(id: string) {
  const { habits } = useServices();
  return useQuery({
    queryKey: qk.habits.detail(id),
    queryFn: async () => {
      const r = await habits.getHabit(id);
      if (!r.ok) throw r.error;
      return r.value;
    },
    enabled: !!id,
  });
}
