import type { AppResult } from '@/core/errors/app-error';
import type { Story } from '../entities/story';
import type { Post } from '../entities/post';
import type { Comment } from '../entities/comment';
import type { Thread } from '../entities/thread';

export interface CommunityRepository {
  getStories(): Promise<AppResult<Story[]>>;
  getFeed(): Promise<AppResult<Post[]>>;
  getThread(id: string): Promise<AppResult<Thread>>;
  likePost(id: string): Promise<AppResult<Post>>;
  addComment(id: string, text: string): Promise<AppResult<Comment>>;
  reportPost(id: string): Promise<AppResult<void>>;
}
