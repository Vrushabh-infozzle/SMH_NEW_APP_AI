import { useMutation } from '@tanstack/react-query';
import { useServices } from '@/core/di';

/**
 * Book-event mutation. The use-case returns Result (never throws); callers branch on result.ok
 * to advance the in-screen flow from summary → confirmation.
 */
export function useBookEvent() {
  const { events } = useServices();
  return useMutation({
    mutationFn: (eventId: string) => events.book(eventId),
  });
}
