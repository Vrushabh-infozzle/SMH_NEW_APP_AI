import { ok, err } from '@starmagic/shared';
import { AppError, type AppResult } from '@/core/errors/app-error';
import type { ProfileRepository } from '../../domain/repositories/profile.repository';
import type {
  Profile,
  UpdateProfileInput,
  ChangePasswordInput,
} from '../../domain/entities/profile';
import type { NotificationItem } from '../../domain/entities/notification';
import { ProfileRemoteDataSource } from '../datasources/profile.remote';
import { toProfile, toNotification } from '../mappers/profile.mapper';

export class ProfileRepositoryImpl implements ProfileRepository {
  constructor(private readonly remote: ProfileRemoteDataSource) {}

  async getProfile(): Promise<AppResult<Profile>> {
    try {
      return ok(toProfile(await this.remote.getProfile()));
    } catch (e) {
      return err(AppError.from(e));
    }
  }

  async updateProfile(input: UpdateProfileInput): Promise<AppResult<Profile>> {
    try {
      return ok(toProfile(await this.remote.updateProfile(input)));
    } catch (e) {
      return err(AppError.from(e));
    }
  }

  async changePassword(input: ChangePasswordInput): Promise<AppResult<void>> {
    try {
      await this.remote.changePassword(input);
      return ok(undefined);
    } catch (e) {
      return err(AppError.from(e));
    }
  }

  async deleteAccount(): Promise<AppResult<void>> {
    try {
      await this.remote.deleteAccount();
      return ok(undefined);
    } catch (e) {
      return err(AppError.from(e));
    }
  }

  async getNotifications(): Promise<AppResult<NotificationItem[]>> {
    try {
      return ok((await this.remote.getNotifications()).notifications.map(toNotification));
    } catch (e) {
      return err(AppError.from(e));
    }
  }
}
