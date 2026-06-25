import { useMutation } from '@tanstack/react-query';
import { useServices } from '@/core/di';

/** Delete-account mutation. The use-case returns Result (never throws); callers branch on result.ok. */
export function useDeleteAccount() {
  const { profile } = useServices();
  return useMutation({
    mutationFn: () => profile.deleteAccount(),
  });
}
