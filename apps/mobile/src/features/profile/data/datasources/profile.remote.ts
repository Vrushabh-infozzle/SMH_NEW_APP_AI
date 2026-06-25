import { httpClient } from '@/core/http/client';
import {
  ProfileDtoSchema,
  NotificationsDtoSchema,
  type ProfileDto,
  type NotificationsDto,
} from '../dto/profile.dto';
import type {
  UpdateProfileInput,
  ChangePasswordInput,
} from '../../domain/entities/profile';

/** Talks to the REST API. In mock mode MSW intercepts these exact requests. */
export class ProfileRemoteDataSource {
  async getProfile(): Promise<ProfileDto> {
    const res = await httpClient.get('/me');
    return ProfileDtoSchema.parse(res.data);
  }

  async updateProfile(input: UpdateProfileInput): Promise<ProfileDto> {
    const res = await httpClient.put('/me', {
      name: input.name,
      username: input.username,
      email: input.email,
      phone: input.phone,
    });
    return ProfileDtoSchema.parse(res.data);
  }

  async changePassword(input: ChangePasswordInput): Promise<void> {
    await httpClient.post('/me/change-password', {
      current_password: input.currentPassword,
      new_password: input.newPassword,
    });
  }

  async deleteAccount(): Promise<void> {
    await httpClient.delete('/me');
  }

  async getNotifications(): Promise<NotificationsDto> {
    const res = await httpClient.get('/notifications');
    return NotificationsDtoSchema.parse(res.data);
  }
}
