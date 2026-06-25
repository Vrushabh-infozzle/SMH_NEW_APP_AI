import type { BlogRepository } from '../repositories/blog.repository';

export const getPost = (repo: BlogRepository, id: string) => repo.getPost(id);
