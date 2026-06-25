import type { ProfileRepository } from '../repositories/profile.repository';

export const getProfile = (repo: ProfileRepository) => repo.getProfile();
