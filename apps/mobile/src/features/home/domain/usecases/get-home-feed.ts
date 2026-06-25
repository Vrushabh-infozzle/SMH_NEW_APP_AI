import type { HomeRepository } from '../repositories/home.repository';

export const getHomeFeed = (repo: HomeRepository) => repo.getFeed();
