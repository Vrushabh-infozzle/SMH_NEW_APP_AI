import { useMutation } from '@tanstack/react-query';
import { useServices } from '@/core/di';
import type { VerifyOtpInput } from '../../domain/entities/otp';

/** Verify a 4-digit OTP code. Returns Result (never throws). */
export function useVerifyOtp() {
  const { auth } = useServices();
  return useMutation({
    mutationFn: (input: VerifyOtpInput) => auth.verifyOtp(input),
  });
}

/** Resend the OTP code. Returns Result (never throws). */
export function useResendOtp() {
  const { auth } = useServices();
  return useMutation({
    mutationFn: (email: string) => auth.resendOtp(email),
  });
}
