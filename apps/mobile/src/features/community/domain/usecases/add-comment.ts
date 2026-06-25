import type { CommunityRepository } from '../repositories/community.repository';

export const addComment = (repo: CommunityRepository, id: string, text: string) =>
  repo.addComment(id, text);
