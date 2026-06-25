import type { ChallengesRepository } from '../repositories/challenges.repository';

export const getActiveChallenge = (repo: ChallengesRepository) => repo.getActiveChallenge();
