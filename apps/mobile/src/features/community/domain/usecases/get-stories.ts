import type { CommunityRepository } from '../repositories/community.repository';

export const getStories = (repo: CommunityRepository) => repo.getStories();
