import type { RewardsRepository } from '../repositories/rewards.repository';

export const getHistory = (repo: RewardsRepository) => repo.getHistory();
