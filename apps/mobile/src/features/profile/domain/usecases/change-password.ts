import type { ProfileRepository } from '../repositories/profile.repository';
import type { ChangePasswordInput } from '../entities/profile';

export const changePassword = (repo: ProfileRepository, input: ChangePasswordInput) =>
  repo.changePassword(input);
