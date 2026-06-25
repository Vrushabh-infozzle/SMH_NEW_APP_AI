import type { ChallengesRepository } from '../repositories/challenges.repository';

export const getChallengeDay = (repo: ChallengesRepository, day: number) =>
  repo.getChallengeDay(day);
