import type { CommunityRepository } from '../repositories/community.repository';

export const getFeed = (repo: CommunityRepository) => repo.getFeed();
