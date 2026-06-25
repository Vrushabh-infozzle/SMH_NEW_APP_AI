import type { AppResult } from '@/core/errors/app-error';
import type { BlogPost } from '../entities/blog-post';

export interface BlogRepository {
  /** Magazine feed — the featured post plus the rest. */
  listPosts(): Promise<AppResult<BlogPost[]>>;
  getPost(id: string): Promise<AppResult<BlogPost>>;
}
