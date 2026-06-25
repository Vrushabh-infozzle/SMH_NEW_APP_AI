import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useServices } from '@/core/di';
import { qk } from '@/core/query/keys';
import type { CardInput } from '../../domain/entities/card-input';

/**
 * Add-card mutation. The use-case returns Result (never throws); callers branch on result.ok
 * to advance the in-screen flow from card → success. On success we invalidate the saved
 * methods so the new card refetches.
 */
export function useAddCard() {
  const { payments } = useServices();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (card: CardInput) => payments.addCard(card),
    onSuccess: (r) => {
      if (r.ok) void qc.invalidateQueries({ queryKey: qk.payments.methods });
    },
  });
}
