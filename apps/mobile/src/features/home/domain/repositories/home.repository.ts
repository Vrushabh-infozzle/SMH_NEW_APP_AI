import type { AppResult } from '@/core/errors/app-error';
import type { HomeFeed } from '../entities/home-feed';

export interface HomeRepository {
  getFeed(): Promise<AppResult<HomeFeed>>;
}
