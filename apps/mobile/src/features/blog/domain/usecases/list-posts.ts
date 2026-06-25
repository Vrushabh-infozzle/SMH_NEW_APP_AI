import type { BlogRepository } from '../repositories/blog.repository';

export const listPosts = (repo: BlogRepository) => repo.listPosts();
