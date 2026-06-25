import type { ChallengesRepository } from '../repositories/challenges.repository';

export const completeDay = (repo: ChallengesRepository, day: number) => repo.completeDay(day);
