import type { RewardsRepository } from '../repositories/rewards.repository';

export const getEarnRules = (repo: RewardsRepository) => repo.getEarnRules();
