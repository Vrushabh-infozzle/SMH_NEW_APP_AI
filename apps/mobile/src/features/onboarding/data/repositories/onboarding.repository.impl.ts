import { ok, err } from '@starmagic/shared';
import { AppError, type AppResult } from '@/core/errors/app-error';
import type { OnboardingRepository } from '../../domain/repositories/onboarding.repository';
import type { OnboardingConfig } from '../../domain/entities/onboarding';
import type { Guide } from '../../domain/entities/guide';
import type { OnboardingAnswers } from '../../domain/entities/answers';
import { OnboardingRemoteDataSource } from '../datasources/onboarding.remote';
import { toOnboardingConfig, toGuide } from '../mappers/onboarding.mapper';

export class OnboardingRepositoryImpl implements OnboardingRepository {
  constructor(private readonly remote: OnboardingRemoteDataSource) {}

  async getConfig(): Promise<AppResult<OnboardingConfig>> {
    try {
      return ok(toOnboardingConfig(await this.remote.getConfig()));
    } catch (e) {
      return err(AppError.from(e));
    }
  }

  async getGuides(): Promise<AppResult<Guide[]>> {
    try {
      return ok((await this.remote.getGuides()).map(toGuide));
    } catch (e) {
      return err(AppError.from(e));
    }
  }

  async submitAnswers(answers: OnboardingAnswers): Promise<AppResult<void>> {
    try {
      await this.remote.submitAnswers(answers);
      return ok(undefined);
    } catch (e) {
      return err(AppError.from(e));
    }
  }
}
