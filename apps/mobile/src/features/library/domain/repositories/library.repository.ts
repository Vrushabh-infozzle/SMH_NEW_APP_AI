import type { AppResult } from '@/core/errors/app-error';
import type { Category } from '../entities/category';
import type { ContentDetail, ContentItem } from '../entities/content';

export interface LibraryRepository {
  getCategories(): Promise<AppResult<Category[]>>;
  listContent(category?: string): Promise<AppResult<ContentItem[]>>;
  getContent(id: string): Promise<AppResult<ContentDetail>>;
  getMeditations(): Promise<AppResult<ContentItem[]>>;
}
