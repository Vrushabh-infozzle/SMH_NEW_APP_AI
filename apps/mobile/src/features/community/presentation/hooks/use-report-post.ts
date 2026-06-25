import { useMutation } from '@tanstack/react-query';
import { useServices } from '@/core/di';

/**
 * Report-post mutation. The use-case returns Result (never throws); callers branch on result.ok.
 */
export function useReportPost() {
  const { community } = useServices();
  return useMutation({
    mutationFn: (id: string) => community.reportPost(id),
  });
}
