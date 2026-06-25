import { ok, err } from '@starmagic/shared';
import { AppError, type AppResult } from '@/core/errors/app-error';
import type { HomeRepository } from '../../domain/repositories/home.repository';
import type { HomeFeed } from '../../domain/entities/home-feed';
import { HomeRemoteDataSource } from '../datasources/home.remote';
import { toHomeFeed } from '../mappers/home.mapper';

export class HomeRepositoryImpl implements HomeRepository {
  constructor(private readonly remote: HomeRemoteDataSource) {}

  async getFeed(): Promise<AppResult<HomeFeed>> {
    try {
      return ok(toHomeFeed(await this.remote.getFeed()));
    } catch (e) {
      return err(AppError.from(e));
    }
  }
}
