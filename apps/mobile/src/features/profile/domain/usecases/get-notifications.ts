import type { ProfileRepository } from '../repositories/profile.repository';

export const getNotifications = (repo: ProfileRepository) => repo.getNotifications();
