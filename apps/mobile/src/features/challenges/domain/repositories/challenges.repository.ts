import type { AppResult } from '@/core/errors/app-error';
import type { Challenge, ChallengeDay } from '../entities/challenge';

export interface ChallengesRepository {
  getActiveChallenge(): Promise<AppResult<Challenge>>;
  getChallengeDay(day: number): Promise<AppResult<ChallengeDay>>;
  completeDay(day: number): Promise<AppResult<Challenge>>;
}
