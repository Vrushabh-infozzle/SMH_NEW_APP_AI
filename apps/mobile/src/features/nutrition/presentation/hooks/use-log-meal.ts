import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useServices } from '@/core/di';
import { qk } from '@/core/query/keys';
import type { MealInput } from '../../domain/entities/nutrition-day';

/**
 * Log-meal mutation. The use-case returns Result (never throws); callers branch on result.ok.
 * On success we invalidate today's nutrition so the new meal + totals refetch.
 */
export function useLogMeal() {
  const { nutrition } = useServices();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (meal: MealInput) => nutrition.logMeal(meal),
    onSuccess: (r) => {
      if (r.ok) void qc.invalidateQueries({ queryKey: qk.nutrition.today });
    },
  });
}
