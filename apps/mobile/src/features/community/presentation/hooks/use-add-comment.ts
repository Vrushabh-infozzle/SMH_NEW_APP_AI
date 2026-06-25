import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useServices } from '@/core/di';
import { qk } from '@/core/query/keys';

/**
 * Add-comment mutation. The use-case returns Result (never throws); callers branch on result.ok.
 * On success we invalidate the post's thread + the feed (comment count) so they refetch.
 */
export function useAddComment(id: string) {
  const { community } = useServices();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (text: string) => community.addComment(id, text),
    onSuccess: (r) => {
      if (r.ok) {
        void qc.invalidateQueries({ queryKey: qk.community.thread(id) });
        void qc.invalidateQueries({ queryKey: qk.community.feed });
      }
    },
  });
}
