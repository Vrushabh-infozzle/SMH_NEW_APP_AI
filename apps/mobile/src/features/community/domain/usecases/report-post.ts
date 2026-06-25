import type { CommunityRepository } from '../repositories/community.repository';

export const reportPost = (repo: CommunityRepository, id: string) => repo.reportPost(id);
