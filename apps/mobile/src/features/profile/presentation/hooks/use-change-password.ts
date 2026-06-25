import { useMutation } from '@tanstack/react-query';
import { useServices } from '@/core/di';
import type { ChangePasswordInput } from '../../domain/entities/profile';

/** Change-password mutation. The use-case returns Result (never throws); callers branch on result.ok. */
export function useChangePassword() {
  const { profile } = useServices();
  return useMutation({
    mutationFn: (input: ChangePasswordInput) => profile.changePassword(input),
  });
}
