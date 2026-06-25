import { httpClient } from '@/core/http/client';
import {
  StoriesDtoSchema,
  FeedDtoSchema,
  ThreadDtoSchema,
  PostDtoSchema,
  CommentDtoSchema,
  type StoriesDto,
  type FeedDto,
  type ThreadDto,
  type PostDto,
  type CommentDto,
} from '../dto/community.dto';

/** Talks to the REST API. In mock mode MSW intercepts these exact requests. */
export class CommunityRemoteDataSource {
  async getStories(): Promise<StoriesDto> {
    const res = await httpClient.get('/community/stories');
    return StoriesDtoSchema.parse(res.data);
  }

  async getFeed(): Promise<FeedDto> {
    const res = await httpClient.get('/community/feed');
    return FeedDtoSchema.parse(res.data);
  }

  async getThread(id: string): Promise<ThreadDto> {
    const res = await httpClient.get(`/community/posts/${id}`);
    return ThreadDtoSchema.parse(res.data);
  }

  async likePost(id: string): Promise<PostDto> {
    const res = await httpClient.post(`/community/posts/${id}/like`);
    return PostDtoSchema.parse(res.data);
  }

  async addComment(id: string, text: string): Promise<CommentDto> {
    const res = await httpClient.post(`/community/posts/${id}/comments`, { text });
    return CommentDtoSchema.parse(res.data);
  }

  async reportPost(id: string): Promise<void> {
    await httpClient.post(`/community/posts/${id}/report`);
  }
}
