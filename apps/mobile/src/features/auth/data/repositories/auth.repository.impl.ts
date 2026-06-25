import { ok, err } from '@starmagic/shared';
import { AppError, type AppResult } from '@/core/errors/app-error';
import { setTokens, clearTokens } from '@/core/storage/secure';
import type { AuthRepository } from '../../domain/repositories/auth.repository';
import type { Credentials, RegisterInput } from '../../domain/entities/credentials';
import type { Session } from '../../domain/entities/session';
import type { VerifyOtpInput } from '../../domain/entities/otp';
import { AuthRemoteDataSource } from '../datasources/auth.remote';
import { toSession } from '../mappers/auth.mapper';

export class AuthRepositoryImpl implements AuthRepository {
  constructor(private readonly remote: AuthRemoteDataSource) {}

  async login(c: Credentials): Promise<AppResult<Session>> {
    try {
      const session = toSession(await this.remote.login(c));
      await setTokens(session.accessToken, session.refreshToken);
      return ok(session);
    } catch (e) {
      return err(AppError.from(e));
    }
  }

  async register(input: RegisterInput): Promise<AppResult<Session>> {
    try {
      const session = toSession(await this.remote.register(input));
      await setTokens(session.accessToken, session.refreshToken);
      return ok(session);
    } catch (e) {
      return err(AppError.from(e));
    }
  }

  async requestPasswordReset(email: string): Promise<AppResult<void>> {
    try {
      await this.remote.requestPasswordReset(email);
      return ok(undefined);
    } catch (e) {
      return err(AppError.from(e));
    }
  }

  async verifyOtp(input: VerifyOtpInput): Promise<AppResult<void>> {
    try {
      await this.remote.verifyOtp(input);
      return ok(undefined);
    } catch (e) {
      return err(AppError.from(e));
    }
  }

  async resendOtp(email: string): Promise<AppResult<void>> {
    try {
      await this.remote.resendOtp(email);
      return ok(undefined);
    } catch (e) {
      return err(AppError.from(e));
    }
  }

  async logout(): Promise<void> {
    await clearTokens();
  }
}
