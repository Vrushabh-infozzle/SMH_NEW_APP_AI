import { httpClient } from '@/core/http/client';
import {
  BlogPostListDtoSchema,
  BlogPostDtoSchema,
  type BlogPostDto,
} from '../dto/blog.dto';

/** Talks to the REST API. In mock mode MSW intercepts these exact requests. */
export class BlogRemoteDataSource {
  async listPosts(): Promise<BlogPostDto[]> {
    const res = await httpClient.get('/blog');
    return BlogPostListDtoSchema.parse(res.data).posts;
  }

  async getPost(id: string): Promise<BlogPostDto> {
    const res = await httpClient.get(`/blog/${id}`);
    return BlogPostDtoSchema.parse(res.data);
  }
}
