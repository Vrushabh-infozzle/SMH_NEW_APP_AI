import type { RewardsRepository } from '../repositories/rewards.repository';

export const getWallet = (repo: RewardsRepository) => repo.getWallet();
