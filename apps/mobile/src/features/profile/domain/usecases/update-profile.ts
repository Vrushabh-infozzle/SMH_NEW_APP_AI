import type { ProfileRepository } from '../repositories/profile.repository';
import type { UpdateProfileInput } from '../entities/profile';

export const updateProfile = (repo: ProfileRepository, input: UpdateProfileInput) =>
  repo.updateProfile(input);
