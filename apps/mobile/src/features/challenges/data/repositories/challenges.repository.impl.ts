import { ok, err } from '@starmagic/shared';
import { AppError, type AppResult } from '@/core/errors/app-error';
import type { ChallengesRepository } from '../../domain/repositories/challenges.repository';
import type { Challenge, ChallengeDay } from '../../domain/entities/challenge';
import { ChallengesRemoteDataSource } from '../datasources/challenges.remote';
import { toChallenge, toChallengeDay } from '../mappers/challenges.mapper';

export class ChallengesRepositoryImpl implements ChallengesRepository {
  constructor(private readonly remote: ChallengesRemoteDataSource) {}

  async getActiveChallenge(): Promise<AppResult<Challenge>> {
    try {
      return ok(toChallenge(await this.remote.getActiveChallenge()));
    } catch (e) {
      return err(AppError.from(e));
    }
  }

  async getChallengeDay(day: number): Promise<AppResult<ChallengeDay>> {
    try {
      return ok(toChallengeDay(await this.remote.getChallengeDay(day)));
    } catch (e) {
      return err(AppError.from(e));
    }
  }

  async completeDay(day: number): Promise<AppResult<Challenge>> {
    try {
      return ok(toChallenge(await this.remote.completeDay(day)));
    } catch (e) {
      return err(AppError.from(e));
    }
  }
}
