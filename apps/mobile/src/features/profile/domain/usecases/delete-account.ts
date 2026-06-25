import type { ProfileRepository } from '../repositories/profile.repository';

export const deleteAccount = (repo: ProfileRepository) => repo.deleteAccount();
