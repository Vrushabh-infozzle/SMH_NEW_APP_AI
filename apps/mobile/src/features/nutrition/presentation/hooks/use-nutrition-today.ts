import { useQuery } from '@tanstack/react-query';
import { useServices } from '@/core/di';
import { qk } from '@/core/query/keys';

/** Query hooks unwrap Result → throw on error so react-query's error state drives the UI. */
export function useNutritionToday() {
  const { nutrition } = useServices();
  return useQuery({
    queryKey: qk.nutrition.today,
    queryFn: async () => {
      const r = await nutrition.getToday();
      if (!r.ok) throw r.error;
      return r.value;
    },
  });
}
