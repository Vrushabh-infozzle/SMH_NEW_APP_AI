import type { AppResult } from '@/core/errors/app-error';
import type {
  Profile,
  UpdateProfileInput,
  ChangePasswordInput,
} from '../entities/profile';
import type { NotificationItem } from '../entities/notification';

export interface ProfileRepository {
  getProfile(): Promise<AppResult<Profile>>;
  updateProfile(input: UpdateProfileInput): Promise<AppResult<Profile>>;
  changePassword(input: ChangePasswordInput): Promise<AppResult<void>>;
  deleteAccount(): Promise<AppResult<void>>;
  getNotifications(): Promise<AppResult<NotificationItem[]>>;
}
