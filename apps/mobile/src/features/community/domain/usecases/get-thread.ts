import type { CommunityRepository } from '../repositories/community.repository';

export const getThread = (repo: CommunityRepository, id: string) => repo.getThread(id);
