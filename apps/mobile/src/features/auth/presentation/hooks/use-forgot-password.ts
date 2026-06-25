import { useMutation } from '@tanstack/react-query';
import { useServices } from '@/core/di';

/** Request a password-reset code. Returns Result (never throws). */
export function useForgotPassword() {
  const { auth } = useServices();
  return useMutation({
    mutationFn: (email: string) => auth.requestPasswordReset(email),
  });
}
