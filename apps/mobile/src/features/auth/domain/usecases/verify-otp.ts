import type { AuthRepository } from '../repositories/auth.repository';
import type { VerifyOtpInput } from '../entities/otp';

export const verifyOtp = (repo: AuthRepository, input: VerifyOtpInput) => repo.verifyOtp(input);
