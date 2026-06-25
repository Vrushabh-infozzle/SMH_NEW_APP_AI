import { ok, err } from '@starmagic/shared';
import { AppError, type AppResult } from '@/core/errors/app-error';
import type { LibraryRepository } from '../../domain/repositories/library.repository';
import type { Category } from '../../domain/entities/category';
import type { ContentDetail, ContentItem } from '../../domain/entities/content';
import { LibraryRemoteDataSource } from '../datasources/library.remote';
import { toCategory, toContentDetail, toContentItem } from '../mappers/library.mapper';

export class LibraryRepositoryImpl implements LibraryRepository {
  constructor(private readonly remote: LibraryRemoteDataSource) {}

  async getCategories(): Promise<AppResult<Category[]>> {
    try {
      return ok((await this.remote.getCategories()).map(toCategory));
    } catch (e) {
      return err(AppError.from(e));
    }
  }

  async listContent(category?: string): Promise<AppResult<ContentItem[]>> {
    try {
      return ok((await this.remote.listContent(category)).map(toContentItem));
    } catch (e) {
      return err(AppError.from(e));
    }
  }

  async getContent(id: string): Promise<AppResult<ContentDetail>> {
    try {
      return ok(toContentDetail(await this.remote.getContent(id)));
    } catch (e) {
      return err(AppError.from(e));
    }
  }

  async getMeditations(): Promise<AppResult<ContentItem[]>> {
    try {
      return ok((await this.remote.getMeditations()).map(toContentItem));
    } catch (e) {
      return err(AppError.from(e));
    }
  }
}
