import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useServices } from '@/core/di';
import { qk } from '@/core/query/keys';

/** Complete-day mutation. The use-case returns Result (never throws); we refresh on ok. */
export function useCompleteDay() {
  const { challenges } = useServices();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (day: number) => challenges.completeDay(day),
    onSuccess: (result, day) => {
      if (!result.ok) return;
      void qc.invalidateQueries({ queryKey: qk.challenges.active });
      void qc.invalidateQueries({ queryKey: qk.challenges.day(day) });
    },
  });
}
