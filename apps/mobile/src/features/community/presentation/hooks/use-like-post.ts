import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useServices } from '@/core/di';
import { qk } from '@/core/query/keys';

/**
 * Like-post mutation. The use-case returns Result (never throws); callers branch on result.ok.
 * On success we invalidate the feed + this post's thread so likes/liked refetch.
 */
export function useLikePost() {
  const { community } = useServices();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => community.likePost(id),
    onSuccess: (r, id) => {
      if (r.ok) {
        void qc.invalidateQueries({ queryKey: qk.community.feed });
        void qc.invalidateQueries({ queryKey: qk.community.thread(id) });
      }
    },
  });
}
