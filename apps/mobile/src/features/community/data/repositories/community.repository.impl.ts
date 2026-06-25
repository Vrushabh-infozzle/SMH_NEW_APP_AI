import { ok, err } from '@starmagic/shared';
import { AppError, type AppResult } from '@/core/errors/app-error';
import type { CommunityRepository } from '../../domain/repositories/community.repository';
import type { Story } from '../../domain/entities/story';
import type { Post } from '../../domain/entities/post';
import type { Comment } from '../../domain/entities/comment';
import type { Thread } from '../../domain/entities/thread';
import { CommunityRemoteDataSource } from '../datasources/community.remote';
import { toStory, toPost, toComment, toThread } from '../mappers/community.mapper';

export class CommunityRepositoryImpl implements CommunityRepository {
  constructor(private readonly remote: CommunityRemoteDataSource) {}

  async getStories(): Promise<AppResult<Story[]>> {
    try {
      return ok((await this.remote.getStories()).stories.map(toStory));
    } catch (e) {
      return err(AppError.from(e));
    }
  }

  async getFeed(): Promise<AppResult<Post[]>> {
    try {
      return ok((await this.remote.getFeed()).posts.map(toPost));
    } catch (e) {
      return err(AppError.from(e));
    }
  }

  async getThread(id: string): Promise<AppResult<Thread>> {
    try {
      return ok(toThread(await this.remote.getThread(id)));
    } catch (e) {
      return err(AppError.from(e));
    }
  }

  async likePost(id: string): Promise<AppResult<Post>> {
    try {
      return ok(toPost(await this.remote.likePost(id)));
    } catch (e) {
      return err(AppError.from(e));
    }
  }

  async addComment(id: string, text: string): Promise<AppResult<Comment>> {
    try {
      return ok(toComment(await this.remote.addComment(id, text)));
    } catch (e) {
      return err(AppError.from(e));
    }
  }

  async reportPost(id: string): Promise<AppResult<void>> {
    try {
      await this.remote.reportPost(id);
      return ok(undefined);
    } catch (e) {
      return err(AppError.from(e));
    }
  }
}
