import { ok, err } from '@starmagic/shared';
import { AppError, type AppResult } from '@/core/errors/app-error';
import type { BlogRepository } from '../../domain/repositories/blog.repository';
import type { BlogPost } from '../../domain/entities/blog-post';
import { BlogRemoteDataSource } from '../datasources/blog.remote';
import { toBlogPost } from '../mappers/blog.mapper';

export class BlogRepositoryImpl implements BlogRepository {
  constructor(private readonly remote: BlogRemoteDataSource) {}

  async listPosts(): Promise<AppResult<BlogPost[]>> {
    try {
      return ok((await this.remote.listPosts()).map(toBlogPost));
    } catch (e) {
      return err(AppError.from(e));
    }
  }

  async getPost(id: string): Promise<AppResult<BlogPost>> {
    try {
      return ok(toBlogPost(await this.remote.getPost(id)));
    } catch (e) {
      return err(AppError.from(e));
    }
  }
}
