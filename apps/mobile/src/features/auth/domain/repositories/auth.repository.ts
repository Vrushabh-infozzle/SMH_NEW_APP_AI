import type { AppResult } from '@/core/errors/app-error';
import type { Credentials, RegisterInput } from '../entities/credentials';
import type { Session } from '../entities/session';
import type { VerifyOtpInput } from '../entities/otp';

export interface AuthRepository {
  login(credentials: Credentials): Promise<AppResult<Session>>;
  register(input: RegisterInput): Promise<AppResult<Session>>;
  requestPasswordReset(email: string): Promise<AppResult<void>>;
  verifyOtp(input: VerifyOtpInput): Promise<AppResult<void>>;
  resendOtp(email: string): Promise<AppResult<void>>;
  logout(): Promise<void>;
}
