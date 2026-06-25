import { useMutation } from '@tanstack/react-query';
import { useServices } from '@/core/di';
import { useAuthStore } from '../stores/auth.store';
import type { RegisterInput } from '../../domain/entities/credentials';

/** Register mutation. The use-case returns Result (never throws); we commit the session on ok. */
export function useRegister() {
  const { auth } = useServices();
  const setSession = useAuthStore((s) => s.setSession);
  return useMutation({
    mutationFn: (input: RegisterInput) => auth.register(input),
    onSuccess: (result) => {
      if (result.ok) setSession(result.value);
    },
  });
}
