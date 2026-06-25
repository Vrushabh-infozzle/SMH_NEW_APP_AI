import { httpClient } from '@/core/http/client';
import { SessionDtoSchema, type SessionDto } from '../dto/auth.dto';
import type { Credentials, RegisterInput } from '../../domain/entities/credentials';
import type { VerifyOtpInput } from '../../domain/entities/otp';

/** Talks to the REST API. In mock mode MSW intercepts these exact requests. */
export class AuthRemoteDataSource {
  async login(c: Credentials): Promise<SessionDto> {
    const res = await httpClient.post('/auth/login', { email: c.email, password: c.password });
    return SessionDtoSchema.parse(res.data);
  }

  async register(input: RegisterInput): Promise<SessionDto> {
    const res = await httpClient.post('/auth/register', input);
    return SessionDtoSchema.parse(res.data);
  }

  async requestPasswordReset(email: string): Promise<void> {
    await httpClient.post('/auth/forgot-password', { email });
  }

  async verifyOtp(input: VerifyOtpInput): Promise<void> {
    await httpClient.post('/auth/verify-otp', { email: input.email, code: input.code });
  }

  async resendOtp(email: string): Promise<void> {
    await httpClient.post('/auth/resend-otp', { email });
  }
}
