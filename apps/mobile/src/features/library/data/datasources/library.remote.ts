import { httpClient } from '@/core/http/client';
import {
  CategoriesDtoSchema,
  ContentDetailDtoSchema,
  ContentListDtoSchema,
  type CategoryDto,
  type ContentDetailDto,
  type ContentItemDto,
} from '../dto/library.dto';

export class LibraryRemoteDataSource {
  async getCategories(): Promise<CategoryDto[]> {
    const res = await httpClient.get('/categories');
    return CategoriesDtoSchema.parse(res.data).categories;
  }

  async listContent(category?: string): Promise<ContentItemDto[]> {
    const res = await httpClient.get('/content', {
      params: category ? { category } : undefined,
    });
    return ContentListDtoSchema.parse(res.data).content;
  }

  async getContent(id: string): Promise<ContentDetailDto> {
    const res = await httpClient.get(`/content/${id}`);
    return ContentDetailDtoSchema.parse(res.data);
  }

  async getMeditations(): Promise<ContentItemDto[]> {
    const res = await httpClient.get('/meditations');
    return ContentListDtoSchema.parse(res.data).content;
  }
}
