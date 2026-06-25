import type { CommunityRepository } from '../repositories/community.repository';

export const likePost = (repo: CommunityRepository, id: string) => repo.likePost(id);
