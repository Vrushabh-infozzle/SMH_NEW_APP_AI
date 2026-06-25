import { useMutation } from '@tanstack/react-query';
import { useServices } from '@/core/di';
import { useAuthStore } from '../stores/auth.store';
import type { Credentials } from '../../domain/entities/credentials';

/** Login mutation. The use-case returns Result (never throws); we commit the session on ok. */
export function useLogin() {
  const { auth } = useServices();
  const setSession = useAuthStore((s) => s.setSession);
  return useMutation({
    mutationFn: (credentials: Credentials) => auth.login(credentials),
    onSuccess: (result) => {
      if (result.ok) setSession(result.value);
    },
  });
}
