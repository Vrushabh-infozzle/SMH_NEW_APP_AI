import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useServices } from '@/core/di';
import { qk } from '@/core/query/keys';

/** Toggle mutation. The use-case returns Result (never throws); we refresh on ok. */
export function useToggleHabit() {
  const { habits } = useServices();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => habits.toggleHabit(id),
    onSuccess: (result, id) => {
      if (!result.ok) return;
      void qc.invalidateQueries({ queryKey: qk.habits.list });
      void qc.invalidateQueries({ queryKey: qk.habits.detail(id) });
    },
  });
}
