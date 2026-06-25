import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useServices } from '@/core/di';
import { qk } from '@/core/query/keys';
import type { UpdateProfileInput } from '../../domain/entities/profile';

/**
 * Update-profile mutation. The use-case returns Result (never throws); callers branch on result.ok.
 * On success we seed the cache + invalidate so the profile screen reflects the new values.
 */
export function useUpdateProfile() {
  const { profile } = useServices();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: UpdateProfileInput) => profile.updateProfile(input),
    onSuccess: (r) => {
      if (r.ok) {
        qc.setQueryData(qk.profile.me, r.value);
        void qc.invalidateQueries({ queryKey: qk.profile.me });
      }
    },
  });
}
